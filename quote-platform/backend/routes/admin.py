"""Authenticated endpoints for admins and super admins."""
import csv
import io
from datetime import datetime

from flask import Blueprint, request, jsonify, g, Response
from sqlalchemy import func
from werkzeug.security import generate_password_hash, check_password_hash

from auth import create_token, require_admin, require_superadmin
from extensions import db, limiter
from models import AdminUser, MarketingLead, Quote, QuoteRequest, RateCard, utcnow
from pricing import build_document

bp = Blueprint("admin", __name__, url_prefix="/api/admin")
CARD_KEYS = ("phases", "items", "projectTypes", "complexityMultipliers", "timelineMultipliers", "settings")


def _card_row():
    return RateCard.query.first()


def _clean(v, n=255):
    return " ".join(str(v or "").split())[:n]


def _json():
    return request.get_json(silent=True) or {}


def _bad(msg, code=400):
    return jsonify(error=msg), code


# ---------- auth ----------
@bp.post("/login")
@limiter.limit("10/minute")
def login():
    d = _json()
    email = _clean(d.get("email")).lower()
    user = AdminUser.query.filter(func.lower(AdminUser.email) == email).first()
    if not user or not check_password_hash(user.password_hash, str(d.get("password") or "")):
        return _bad("Invalid email or password.", 401)
    return jsonify(token=create_token(user), user=user.to_dict())


@bp.get("/me")
@require_admin
def me():
    s = _card_row().data.get("settings", {})
    return jsonify(
        user=g.admin.to_dict(),
        companyName=s.get("companyName", ""),
        newRequests=QuoteRequest.query.filter_by(status="new").count(),
    )


@bp.put("/password")
@require_admin
def change_password():
    d = _json()
    if not check_password_hash(g.admin.password_hash, str(d.get("currentPassword") or "")):
        return _bad("Current password is incorrect.")
    new = str(d.get("newPassword") or "")
    if len(new) < 8:
        return _bad("New password must be at least 8 characters.")
    g.admin.password_hash = generate_password_hash(new)
    db.session.commit()
    return jsonify(ok=True)


# ---------- rate card ----------
@bp.get("/rate-card")
@require_admin
def get_rate_card():
    return jsonify(_card_row().data)


@bp.put("/rate-card")
@require_superadmin
def put_rate_card():
    d = request.get_json(silent=True)
    if not isinstance(d, dict) or any(k not in d for k in CARD_KEYS):
        return _bad("Invalid rate card payload.")
    row = _card_row()
    row.data = {k: d[k] for k in CARD_KEYS}
    db.session.commit()
    return jsonify(row.data)


# ---------- quotes ----------
def _apply(q, d, card):
    q.client_name = _clean(d.get("clientName"))
    q.client_email = _clean(d.get("clientEmail")).lower()
    q.project_name = _clean(d.get("projectName"))
    q.project_type_id = _clean(d.get("projectTypeId"), 60)
    pt = next((p for p in card.get("projectTypes", []) if p["id"] == q.project_type_id), None)
    q.project_type_name = pt["name"] if pt else ""
    q.mode = d.get("mode") if d.get("mode") in ("fixed", "hourly", "both") else "fixed"
    q.complexity = _clean(d.get("complexity"), 30) or "standard"
    q.timeline = _clean(d.get("timeline"), 30) or "standard"
    try:
        q.pages_count = max(1, min(500, int(d.get("pagesCount") or 1)))
    except (TypeError, ValueError):
        q.pages_count = 1
    q.selections = {str(k): True for k, v in (d.get("selections") or {}).items() if v}
    q.notes = str(d.get("notes") or "")[:10000]
    if d.get("status") in ("draft", "sent"):
        q.status = d["status"]
    if q.status == "sent" and not (q.client_name and q.project_name and q.selections):
        return "To publish, add a client name, a project name and at least one line item."
    q.document = build_document(q.inputs(), card)
    q.total = q.document["total"]
    return None


def _assign_number(q):
    q.number = f"Q-{datetime.now().year}-{q.id:04d}"


def _link_request(q, rid):
    try:
        r = db.session.get(QuoteRequest, int(rid)) if rid else None
    except (TypeError, ValueError):
        r = None
    if r:
        r.status = "quoted"
        r.quote_id = q.id
        q.request_id = r.id


@bp.get("/quotes")
@require_admin
def list_quotes():
    rows = Quote.query.order_by(Quote.updated_at.desc()).all()
    return jsonify([r.to_summary() for r in rows])


@bp.get("/quotes/<int:qid>")
@require_admin
def get_quote(qid):
    return jsonify(db.get_or_404(Quote, qid).to_admin_dict())


@bp.post("/quotes")
@require_admin
def create_quote():
    d = _json()
    q = Quote(created_by=g.admin.id, status="draft")
    err = _apply(q, d, _card_row().data)
    if err:
        return _bad(err)
    db.session.add(q)
    db.session.flush()
    _assign_number(q)
    _link_request(q, d.get("requestId"))
    db.session.commit()
    return jsonify(q.to_admin_dict()), 201


@bp.put("/quotes/<int:qid>")
@require_admin
def update_quote(qid):
    q = db.get_or_404(Quote, qid)
    err = _apply(q, _json(), _card_row().data)
    if err:
        db.session.rollback()
        return _bad(err)
    q.updated_at = utcnow()
    db.session.commit()
    return jsonify(q.to_admin_dict())


@bp.post("/quotes/<int:qid>/duplicate")
@require_admin
def duplicate_quote(qid):
    src = db.get_or_404(Quote, qid)
    q = Quote(created_by=g.admin.id, status="draft")
    for f in ("client_name", "client_email", "project_type_id", "project_type_name",
              "mode", "complexity", "timeline", "pages_count", "notes"):
        setattr(q, f, getattr(src, f))
    q.project_name = (src.project_name + " (copy)")[:255]
    q.selections = dict(src.selections or {})
    q.document = build_document(q.inputs(), _card_row().data)
    q.total = q.document["total"]
    db.session.add(q)
    db.session.flush()
    _assign_number(q)
    db.session.commit()
    return jsonify(q.to_admin_dict()), 201


@bp.delete("/quotes/<int:qid>")
@require_admin
def delete_quote(qid):
    q = db.get_or_404(Quote, qid)
    QuoteRequest.query.filter_by(quote_id=q.id).update({"quote_id": None})
    db.session.delete(q)
    db.session.commit()
    return jsonify(ok=True)


# ---------- requests ----------
@bp.get("/requests")
@require_admin
def list_requests():
    card = _card_row().data
    rows = QuoteRequest.query.order_by(QuoteRequest.created_at.desc()).all()
    return jsonify([r.to_dict(card) for r in rows])


@bp.get("/requests/<int:rid>")
@require_admin
def get_request(rid):
    return jsonify(db.get_or_404(QuoteRequest, rid).to_dict(_card_row().data))


@bp.patch("/requests/<int:rid>")
@require_admin
def update_request(rid):
    r = db.get_or_404(QuoteRequest, rid)
    status = _json().get("status")
    if status not in ("new", "quoted", "dismissed"):
        return _bad("Invalid status.")
    r.status = status
    db.session.commit()
    return jsonify(r.to_dict(_card_row().data))


@bp.delete("/requests/<int:rid>")
@require_admin
def delete_request(rid):
    db.session.delete(db.get_or_404(QuoteRequest, rid))
    db.session.commit()
    return jsonify(ok=True)


# ---------- marketing leads ----------
@bp.get("/marketing-leads")
@require_admin
def list_marketing_leads():
    channel = _clean(request.args.get("channel"), 10).upper() or "ANY"
    query = MarketingLead.query
    if channel == "SMS":
        query = query.filter_by(sms_status="OPTED_IN")
    elif channel == "EMAIL":
        query = query.filter_by(email_status="OPTED_IN")
    elif channel == "ANY":
        query = query.filter((MarketingLead.sms_status == "OPTED_IN") | (MarketingLead.email_status == "OPTED_IN"))
    elif channel != "ALL":
        return _bad("Invalid channel filter.")
    rows = query.order_by(MarketingLead.updated_at.desc()).all()
    if request.args.get("format") != "csv":
        return jsonify([r.to_admin_dict() for r in rows])
    out = io.StringIO(newline="")
    writer = csv.writer(out)
    writer.writerow(["name", "email", "phone_e164", "interest", "source", "sms_status", "email_status", "updated_at"])
    for row in rows:
        writer.writerow([
            row.full_name, row.email or "", row.phone_e164 or "", row.interest_tag, row.source,
            row.sms_status, row.email_status, row.updated_at.isoformat() if row.updated_at else "",
        ])
    return Response(
        out.getvalue(), mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=marketing-leads.csv", "Cache-Control": "no-store"},
    )


# ---------- users (super admin) ----------
@bp.get("/users")
@require_superadmin
def list_users():
    return jsonify([u.to_dict() for u in AdminUser.query.order_by(AdminUser.created_at).all()])


@bp.post("/users")
@require_superadmin
def create_user():
    d = _json()
    email = _clean(d.get("email")).lower()
    password = str(d.get("password") or "")
    role = d.get("role") if d.get("role") in ("admin", "superadmin") else "admin"
    if "@" not in email:
        return _bad("Enter a valid email.")
    if len(password) < 8:
        return _bad("Password must be at least 8 characters.")
    if AdminUser.query.filter(func.lower(AdminUser.email) == email).first():
        return _bad("A user with that email already exists.")
    u = AdminUser(email=email, name=_clean(d.get("name"), 120), role=role, password_hash=generate_password_hash(password))
    db.session.add(u)
    db.session.commit()
    return jsonify(u.to_dict()), 201


@bp.delete("/users/<int:uid>")
@require_superadmin
def delete_user(uid):
    if uid == g.admin.id:
        return _bad("You can't remove your own account.")
    u = db.get_or_404(AdminUser, uid)
    if u.role == "superadmin" and AdminUser.query.filter_by(role="superadmin").count() <= 1:
        return _bad("At least one super admin must remain.")
    db.session.delete(u)
    db.session.commit()
    return jsonify(ok=True)
