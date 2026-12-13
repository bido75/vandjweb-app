"""Marketing consent, preference, and inbound SMS keyword endpoints."""
import hmac
import re
from datetime import timezone
from urllib.parse import urlsplit

from flask import Blueprint, Response, current_app, jsonify, request
from sqlalchemy import func, or_
from twilio.request_validator import RequestValidator

from extensions import db, limiter
from models import ConsentAuditLog, MarketingLead, utcnow

bp = Blueprint("marketing", __name__, url_prefix="/api/public/marketing")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SMS_DISCLOSURE = (
    "I agree to receive recurring promotional and service-related text messages from V and J Web "
    "Design and Hosting at the number provided. Consent is not a "
    "condition of purchase. Message frequency varies. Message and data rates may apply. Reply STOP "
    "to unsubscribe or HELP for help. Privacy Policy and Messaging Terms."
)
EMAIL_DISCLOSURE = (
    "I agree to receive promotional and service-related emails from V and J Web Design and Hosting. "
    "Consent is not a condition of purchase, and I can unsubscribe at any time. Privacy Policy."
)
STOP_WORDS = {"STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "REVOKE", "OPTOUT"}
START_WORDS = {"START", "UNSTOP", "YES"}
HELP_WORDS = {"HELP", "INFO"}


def _clean(value, limit=255):
    return " ".join(str(value or "").split())[:limit]


def _email(value):
    value = _clean(value).lower()
    return value if EMAIL_RE.match(value) else None


def _phone(value):
    raw = _clean(value, 40)
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 10:
        digits = "1" + digits
    if len(digits) != 11 or not digits.startswith("1") or digits[1] in "01" or digits[4] in "01":
        return None
    return "+" + digits


def _request_context(data):
    trusted = bool(current_app.config.get("SITE_API_KEY")) and hmac.compare_digest(
        current_app.config.get("SITE_API_KEY", ""), request.headers.get("X-Site-Key", "")
    )
    ip = request.headers.get("X-Visitor-IP") if trusted else request.remote_addr
    agent = request.headers.get("X-Visitor-User-Agent") if trusted else request.user_agent.string
    source_url = _clean(data.get("sourceUrl"), 1000)
    if source_url:
        parsed = urlsplit(source_url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            source_url = ""
    return _clean(ip, 64) or None, _clean(agent, 500) or None, source_url


def _find_lead(email=None, phone=None):
    matches = MarketingLead.query.filter(or_(
        MarketingLead.email == email if email else False,
        MarketingLead.phone_e164 == phone if phone else False,
    )).all()
    if len(matches) > 1:
        return None, "The email and phone belong to different preference records. Contact support for help."
    return (matches[0] if matches else None), None


def _get_or_create(email=None, phone=None):
    lead, error = _find_lead(email, phone)
    if error:
        return None, error
    if not lead:
        lead = MarketingLead(email=email, phone_e164=phone)
        db.session.add(lead)
        db.session.flush()
    else:
        if email and not lead.email:
            lead.email = email
        if phone and not lead.phone_e164:
            lead.phone_e164 = phone
    return lead, None


def _record(lead, channel, action, method, disclosure, source_url, ip, agent):
    db.session.add(ConsentAuditLog(
        lead_id=lead.id, channel=channel, action=action, method=method,
        consent_text_snapshot=disclosure, source_url=source_url,
        ip_address=ip, user_agent=agent,
    ))


def _set_status(lead, channel, opted_in):
    now = utcnow()
    status = "OPTED_IN" if opted_in else "OPTED_OUT"
    if channel == "SMS":
        lead.sms_status = status
        lead.sms_opted_in_at = now if opted_in else lead.sms_opted_in_at
        lead.sms_opted_out_at = None if opted_in else now
    else:
        lead.email_status = status
        lead.email_opted_in_at = now if opted_in else lead.email_opted_in_at
        lead.email_opted_out_at = None if opted_in else now


@bp.post("/subscribe")
@limiter.limit("5/minute;20/day")
def subscribe():
    data = request.get_json(silent=True) or {}
    if data.get("website"):
        return jsonify(ok=True), 201
    sms_consent = data.get("smsConsent") is True
    email_consent = data.get("emailConsent") is True
    email = _email(data.get("email")) if data.get("email") else None
    phone = _phone(data.get("phone")) if data.get("phone") else None
    fields = {}
    if not sms_consent and not email_consent:
        fields["consent"] = "Choose email, SMS, or both if you would like marketing updates."
    if email_consent and not email:
        fields["email"] = "Enter a valid email address for email updates."
    if sms_consent and not phone:
        fields["phone"] = "Enter a valid US or Canadian mobile number for SMS updates."
    if fields:
        return jsonify(error="Check the highlighted fields.", fields=fields), 400

    lead, error = _get_or_create(email, phone)
    if error:
        return jsonify(error=error), 409
    lead.full_name = _clean(data.get("fullName"), 120) or lead.full_name
    lead.interest_tag = _clean(data.get("interestTag"), 120) or lead.interest_tag
    lead.source = _clean(data.get("source"), 80) or lead.source
    ip, agent, source_url = _request_context(data)
    if sms_consent:
        _set_status(lead, "SMS", True)
        _record(lead, "SMS", "OPT_IN", "WEB_FORM", SMS_DISCLOSURE, source_url, ip, agent)
    if email_consent:
        _set_status(lead, "EMAIL", True)
        _record(lead, "EMAIL", "OPT_IN", "WEB_FORM", EMAIL_DISCLOSURE, source_url, ip, agent)
    db.session.commit()
    return jsonify(ok=True, smsStatus=lead.sms_status, emailStatus=lead.email_status), 201


@bp.post("/unsubscribe")
@limiter.limit("10/minute;40/day")
def unsubscribe():
    data = request.get_json(silent=True) or {}
    email = _email(data.get("email")) if data.get("email") else None
    phone = _phone(data.get("phone")) if data.get("phone") else None
    channel = _clean(data.get("channel"), 10).upper() or "BOTH"
    fields = {}
    if channel not in ("SMS", "EMAIL", "BOTH"):
        fields["channel"] = "Choose SMS, email, or both."
    if channel in ("EMAIL", "BOTH") and not email:
        fields["email"] = "Enter the email address to unsubscribe."
    if channel in ("SMS", "BOTH") and not phone:
        fields["phone"] = "Enter the mobile number to unsubscribe."
    if fields:
        return jsonify(error="Check the highlighted fields.", fields=fields), 400
    lead, error = _get_or_create(email, phone)
    if error:
        return jsonify(error=error), 409
    ip, agent, source_url = _request_context(data)
    for item in (("SMS", phone), ("EMAIL", email)):
        if channel in (item[0], "BOTH") and item[1]:
            _set_status(lead, item[0], False)
            _record(lead, item[0], "OPT_OUT", "WEB_PREFERENCE_CENTER", "", source_url, ip, agent)
    db.session.commit()
    return jsonify(ok=True)


def _valid_twilio_signature():
    token = current_app.config.get("TWILIO_AUTH_TOKEN", "")
    if not token:
        return not current_app.config.get("REQUIRE_TWILIO_SIGNATURE", True)
    supplied = request.headers.get("X-Twilio-Signature", "")
    url = current_app.config.get("TWILIO_WEBHOOK_URL") or request.url
    return RequestValidator(token).validate(url, request.form, supplied)


def _twiml(message=""):
    escaped = (message.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
    body = f"<Response><Message>{escaped}</Message></Response>" if message else "<Response></Response>"
    return Response(body, mimetype="application/xml")


@bp.post("/webhooks/sms/inbound")
@limiter.limit("60/minute")
def inbound_sms():
    if not _valid_twilio_signature():
        return jsonify(error="Invalid webhook signature."), 403
    phone = _phone(request.form.get("From"))
    keyword = _clean(request.form.get("OptOutType") or request.form.get("Body"), 40).upper()
    if not phone:
        return _twiml()
    action = "STOP" if keyword in STOP_WORDS else "START" if keyword in START_WORDS else "HELP" if keyword in HELP_WORDS else ""
    if not action:
        return _twiml()
    lead, error = _get_or_create(phone=phone)
    if error:
        return _twiml()
    ip, agent, _ = _request_context({})
    method = f"SMS_KEYWORD_{action}"
    if action == "STOP":
        _set_status(lead, "SMS", False)
        _record(lead, "SMS", "OPT_OUT", method, "", request.url, ip, agent)
        reply = "V and J Web Design: You are unsubscribed and will no longer receive SMS messages. Reply START to resubscribe."
    elif action == "START":
        _set_status(lead, "SMS", True)
        _record(lead, "SMS", "OPT_IN", method, SMS_DISCLOSURE, request.url, ip, agent)
        reply = "V and J Web Design: You are resubscribed. Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to cancel."
    else:
        _record(lead, "SMS", "HELP_REQUEST", method, "", request.url, ip, agent)
        reply = "V and J Web Design: Call (302) 385-1122 or email info@vandjwebdesign.com. Reply STOP to unsubscribe."
    db.session.commit()
    # Advanced Opt-Out has already sent the configured reply when OptOutType is present.
    return _twiml("" if request.form.get("OptOutType") else reply)
