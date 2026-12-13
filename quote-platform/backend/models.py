from datetime import datetime, timezone
from sqlalchemy import event

from extensions import db


def utcnow():
    return datetime.now(timezone.utc)


def iso(dt):
    return dt.isoformat() if dt else None


def _find(card, key, id_):
    if not card:
        return {}
    return next((x for x in card.get(key, []) if x.get("id") == id_), {})


class AdminUser(db.Model):
    __tablename__ = "admin_users"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    name = db.Column(db.String(120), default="")
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="admin")  # admin | superadmin
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)

    def to_dict(self):
        return {"id": self.id, "email": self.email, "name": self.name, "role": self.role, "createdAt": iso(self.created_at)}


class RateCard(db.Model):
    """Single-row table holding the whole pricing configuration as JSON."""
    __tablename__ = "rate_card"
    id = db.Column(db.Integer, primary_key=True)
    data = db.Column(db.JSON, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class QuoteRequest(db.Model):
    __tablename__ = "quote_requests"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    company = db.Column(db.String(160), default="")
    email = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(60), default="")
    project_name = db.Column(db.String(255), nullable=False)
    project_type_id = db.Column(db.String(60), default="")
    pages_count = db.Column(db.Integer, default=1)
    timeline = db.Column(db.String(30), default="standard")
    description = db.Column(db.Text, default="")
    status = db.Column(db.String(20), nullable=False, default="new")  # new | quoted | dismissed
    quote_id = db.Column(db.Integer, nullable=True)
    # Optional instant estimate captured by the website's price calculator:
    # {projectTypeId, complexity, timeline, pagesCount, selections, low, high, source}
    estimate = db.Column(db.JSON, nullable=True)
    source = db.Column(db.String(40), default="")  # e.g. "website-calculator", "website-quote-form"
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)

    def to_dict(self, card=None):
        pt = _find(card, "projectTypes", self.project_type_id)
        tl = _find(card, "timelineMultipliers", self.timeline)
        return {
            "id": self.id,
            "name": self.name,
            "company": self.company,
            "email": self.email,
            "phone": self.phone,
            "projectName": self.project_name,
            "projectTypeId": self.project_type_id,
            "projectTypeName": pt.get("name", self.project_type_id),
            "pagesBased": bool(pt.get("pagesBased")),
            "pagesCount": self.pages_count,
            "timeline": self.timeline,
            "timelineName": tl.get("name", self.timeline),
            "description": self.description,
            "status": self.status,
            "quoteId": self.quote_id,
            "estimate": self.estimate,
            "source": self.source or "",
            "createdAt": iso(self.created_at),
        }


class MarketingLead(db.Model):
    """Current contact preferences. Consent history lives in ConsentAuditLog."""
    __tablename__ = "marketing_leads"
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), default="")
    email = db.Column(db.String(255), unique=True, nullable=True, index=True)
    phone_e164 = db.Column(db.String(20), unique=True, nullable=True, index=True)
    interest_tag = db.Column(db.String(120), default="")
    source = db.Column(db.String(80), default="")
    sms_status = db.Column(db.String(20), nullable=False, default="PENDING")
    email_status = db.Column(db.String(20), nullable=False, default="PENDING")
    sms_opted_in_at = db.Column(db.DateTime(timezone=True), nullable=True)
    sms_opted_out_at = db.Column(db.DateTime(timezone=True), nullable=True)
    email_opted_in_at = db.Column(db.DateTime(timezone=True), nullable=True)
    email_opted_out_at = db.Column(db.DateTime(timezone=True), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    def to_admin_dict(self):
        return {
            "id": self.id,
            "fullName": self.full_name,
            "email": self.email or "",
            "phoneE164": self.phone_e164 or "",
            "interestTag": self.interest_tag,
            "source": self.source,
            "smsStatus": self.sms_status,
            "emailStatus": self.email_status,
            "smsOptedInAt": iso(self.sms_opted_in_at),
            "smsOptedOutAt": iso(self.sms_opted_out_at),
            "emailOptedInAt": iso(self.email_opted_in_at),
            "emailOptedOutAt": iso(self.email_opted_out_at),
            "createdAt": iso(self.created_at),
            "updatedAt": iso(self.updated_at),
        }


class ConsentAuditLog(db.Model):
    """Append-only evidence of every marketing preference transition."""
    __tablename__ = "consent_audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    lead_id = db.Column(db.Integer, db.ForeignKey("marketing_leads.id"), nullable=False, index=True)
    channel = db.Column(db.String(10), nullable=False)  # SMS | EMAIL
    action = db.Column(db.String(20), nullable=False)  # OPT_IN | OPT_OUT | HELP_REQUEST
    method = db.Column(db.String(40), nullable=False)
    consent_text_snapshot = db.Column(db.Text, nullable=False, default="")
    source_url = db.Column(db.String(1000), nullable=False, default="")
    ip_address = db.Column(db.String(64), nullable=True)
    user_agent = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, nullable=False, index=True)

    lead = db.relationship("MarketingLead", backref=db.backref("consent_events", lazy="dynamic"))


@event.listens_for(ConsentAuditLog, "before_update")
@event.listens_for(ConsentAuditLog, "before_delete")
def _consent_log_is_append_only(_mapper, _connection, _target):
    raise ValueError("Consent audit records are append-only.")


class Quote(db.Model):
    __tablename__ = "quotes"
    id = db.Column(db.Integer, primary_key=True)
    number = db.Column(db.String(30), unique=True)
    client_name = db.Column(db.String(255), default="")
    client_email = db.Column(db.String(255), default="")
    project_name = db.Column(db.String(255), default="")
    project_type_id = db.Column(db.String(60), default="")
    project_type_name = db.Column(db.String(160), default="")
    mode = db.Column(db.String(10), default="fixed")  # fixed | hourly | both
    complexity = db.Column(db.String(30), default="standard")
    timeline = db.Column(db.String(30), default="standard")
    pages_count = db.Column(db.Integer, default=1)
    selections = db.Column(db.JSON, default=dict)
    notes = db.Column(db.Text, default="")  # internal only, never sent to clients
    status = db.Column(db.String(10), nullable=False, default="draft")  # draft | sent
    document = db.Column(db.JSON)  # priced snapshot shown to the client
    total = db.Column(db.Float, default=0)
    request_id = db.Column(db.Integer, nullable=True)
    created_by = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    def inputs(self):
        return {
            "mode": self.mode,
            "complexity": self.complexity,
            "timeline": self.timeline,
            "pagesCount": self.pages_count,
            "selections": self.selections or {},
        }

    def to_summary(self):
        return {
            "id": self.id,
            "number": self.number,
            "clientName": self.client_name,
            "clientEmail": self.client_email,
            "projectName": self.project_name,
            "projectTypeId": self.project_type_id,
            "projectTypeName": self.project_type_name,
            "status": self.status,
            "total": self.total,
            "totalDisplay": (self.document or {}).get("totalDisplay", ""),
            "createdAt": iso(self.created_at),
            "updatedAt": iso(self.updated_at),
        }

    def to_admin_dict(self):
        d = self.to_summary()
        d.update({
            "mode": self.mode,
            "complexity": self.complexity,
            "timeline": self.timeline,
            "pagesCount": self.pages_count,
            "selections": self.selections or {},
            "notes": self.notes,
            "requestId": self.request_id,
            "document": self.document,
        })
        return d

    def to_client_dict(self):
        return {
            "id": self.id,
            "number": self.number,
            "clientName": self.client_name,
            "projectName": self.project_name,
            "projectTypeName": self.project_type_name,
            "date": iso(self.updated_at),
            "document": self.document,
        }
