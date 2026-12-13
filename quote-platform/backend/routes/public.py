"""Public, unauthenticated endpoints used by the client-facing site."""
import re

import hmac

from flask import Blueprint, current_app, request, jsonify
from sqlalchemy import func, or_

from extensions import db, limiter
from models import Quote, QuoteRequest, RateCard
from pricing import build_document

bp = Blueprint("public", __name__, url_prefix="/api/public")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _trusted_site():
    key = current_app.config.get("SITE_API_KEY") or ""
    sent = request.headers.get("X-Site-Key", "")
    return bool(key) and hmac.compare_digest(key, sent)


def _card():
    return RateCard.query.first().data


def _clean(d, key, n=255):
    return " ".join(str(d.get(key) or "").split())[:n]


@bp.get("/config")
def public_config():
    c = _card()
    s = c.get("settings", {})
    return jsonify(
        companyName=s.get("companyName", ""),
        currency=s.get("currency", "USD"),
        projectTypes=[
            {"id": p["id"], "name": p["name"], "description": p.get("description", ""), "pagesBased": bool(p.get("pagesBased"))}
            for p in c.get("projectTypes", []) if p["id"] != "other"
        ],
        timelines=[{"id": t["id"], "name": t["name"], "blurb": t.get("blurb", "")} for t in c.get("timelineMultipliers", [])],
    )


@bp.get("/estimator")
def public_estimator():
    """Public slice of the rate card for the website's instant price calculator.
    Hourly rates, estimated hours and anything internal are deliberately left out."""
    c = _card()
    s = c.get("settings", {})
    resp = jsonify(
        companyName=s.get("companyName", ""),
        currency=s.get("currency", "USD"),
        roundTo=s.get("roundTo", 10),
        showRange=s.get("showRange", True),
        depositPct=s.get("depositPct", 50),
        phases=[{"id": p["id"], "name": p["name"], "blurb": p.get("blurb", "")} for p in c.get("phases", [])],
        items=[
            {
                "id": i["id"], "phaseId": i.get("phaseId"), "name": i.get("name", ""),
                "explanation": i.get("explanation", ""), "fixedPrice": float(i.get("fixedPrice") or 0),
                "perPage": bool(i.get("perPage")),
            }
            for i in c.get("items", [])
        ],
        projectTypes=[
            {
                "id": p["id"], "name": p["name"], "description": p.get("description", ""),
                "pagesBased": bool(p.get("pagesBased")), "complexity": p.get("complexity", "standard"),
                "timeline": p.get("timeline", "standard"), "defaultItems": p.get("defaultItems", []),
            }
            for p in c.get("projectTypes", []) if p["id"] != "other"
        ],
        complexityMultipliers=[
            {"id": m["id"], "name": m["name"], "multiplier": m.get("multiplier", 1), "blurb": m.get("blurb", "")}
            for m in c.get("complexityMultipliers", [])
        ],
        timelineMultipliers=[
            {"id": m["id"], "name": m["name"], "multiplier": m.get("multiplier", 1), "blurb": m.get("blurb", "")}
            for m in c.get("timelineMultipliers", [])
        ],
    )
    resp.headers["Cache-Control"] = "public, max-age=300"
    return resp


def _clean_estimate(raw, card):
    """Validate a calculator estimate and re-price it on the server (never trust client totals)."""
    if not isinstance(raw, dict):
        return None
    item_ids = {i["id"] for i in card.get("items", [])}
    sel_in = raw.get("selections") or {}
    if not isinstance(sel_in, dict):
        return None
    selections = {k: True for k, v in sel_in.items() if v and k in item_ids}
    if not selections:
        return None
    cm_ids = {m["id"] for m in card.get("complexityMultipliers", [])}
    tl_ids = {m["id"] for m in card.get("timelineMultipliers", [])}
    pt_ids = {p["id"] for p in card.get("projectTypes", [])}
    complexity = raw.get("complexity") if raw.get("complexity") in cm_ids else "standard"
    timeline = raw.get("timeline") if raw.get("timeline") in tl_ids else "standard"
    try:
        pages = max(1, min(500, int(raw.get("pagesCount") or 1)))
    except (TypeError, ValueError):
        pages = 1
    doc = build_document(
        {"mode": "fixed", "complexity": complexity, "timeline": timeline, "pagesCount": pages, "selections": selections},
        card,
    )
    return {
        "projectTypeId": raw.get("projectTypeId") if raw.get("projectTypeId") in pt_ids else "other",
        "complexity": complexity,
        "timeline": timeline,
        "pagesCount": pages,
        "selections": selections,
        "total": doc["total"],
        "low": doc["min"],
        "high": doc["max"],
    }


@bp.post("/requests")
@limiter.limit("5/minute;40/day", exempt_when=_trusted_site)
def create_request():
    d = request.get_json(silent=True) or {}
    if d.get("website"):  # honeypot field: bots fill it, humans never see it
        return jsonify(ok=True), 201

    name, email = _clean(d, "name", 120), _clean(d, "email").lower()
    project = _clean(d, "projectName")
    description = str(d.get("description") or "").strip()[:5000]

    fields = {}
    if len(name) < 2:
        fields["name"] = "Please enter your full name."
    if not EMAIL_RE.match(email):
        fields["email"] = "Please enter a valid email address."
    if len(project) < 3:
        fields["projectName"] = "Please give your project a name."
    if len(description) < 10:
        fields["description"] = "Please describe your project in a sentence or two."
    if fields:
        return jsonify(error="Please complete the highlighted fields.", fields=fields), 400

    c = _card()
    pt_ids = {p["id"] for p in c.get("projectTypes", [])}
    tl_ids = {t["id"] for t in c.get("timelineMultipliers", [])}
    pt = _clean(d, "projectTypeId", 60)
    tl = _clean(d, "timeline", 30)
    try:
        pages = max(1, min(500, int(d.get("pagesCount") or 1)))
    except (TypeError, ValueError):
        pages = 1

    r = QuoteRequest(
        name=name,
        company=_clean(d, "company", 160),
        email=email,
        phone=_clean(d, "phone", 60),
        project_name=project,
        project_type_id=pt if pt in pt_ids else "other",
        pages_count=pages,
        timeline=tl if tl in tl_ids else "standard",
        description=description,
        estimate=_clean_estimate(d.get("estimate"), c),
        source=_clean(d, "source", 40),
    )
    db.session.add(r)
    db.session.commit()
    # TODO: send a notification email to your team here (see README "Next steps").
    return jsonify(ok=True, id=r.id), 201


@bp.post("/quotes/lookup")
@limiter.limit("10/minute;100/day")
def lookup_quotes():
    """Exact (case-insensitive) match on the full client/company name OR full project name.
    Only published quotes are returned, and internal notes are never included."""
    d = request.get_json(silent=True) or {}
    q = _clean(d, "query").lower()
    if len(q) < 3:
        return jsonify([])
    rows = (
        Quote.query
        .filter(Quote.status == "sent")
        .filter(or_(func.lower(Quote.client_name) == q, func.lower(Quote.project_name) == q))
        .order_by(Quote.updated_at.desc())
        .all()
    )
    return jsonify([r.to_client_dict() for r in rows])
