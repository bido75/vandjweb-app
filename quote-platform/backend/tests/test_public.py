import os
import sys

import pytest
from twilio.request_validator import RequestValidator

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
os.environ.setdefault("ADMIN_EMAIL", "owner@example.com")
os.environ.setdefault("ADMIN_PASSWORD", "test-password-123")

from app import create_app  # noqa: E402
from config import Config  # noqa: E402
from extensions import db  # noqa: E402
from models import ConsentAuditLog, MarketingLead, QuoteRequest  # noqa: E402


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    RATELIMIT_ENABLED = False
    REQUIRE_TWILIO_SIGNATURE = False


@pytest.fixture()
def client():
    app = create_app(TestConfig)
    with app.test_client() as c, app.app_context():
        yield c


def test_estimator_hides_internal_rates(client):
    r = client.get("/api/public/estimator")
    assert r.status_code == 200
    data = r.get_json()
    assert data["items"] and data["projectTypes"] and data["phases"]
    item = data["items"][0]
    assert "hourlyRate" not in item and "estHours" not in item
    assert all(p["id"] != "other" for p in data["projectTypes"])
    assert "max-age" in r.headers.get("Cache-Control", "")


def _payload(**kw):
    base = {
        "name": "Jane Client", "email": "jane@example.com", "projectName": "Bakery website",
        "description": "A five page site for our bakery in Elkton.", "projectTypeId": "staticsite",
        "pagesCount": 5, "timeline": "standard",
    }
    base.update(kw)
    return base


def test_request_with_estimate_is_repriced_on_server(client):
    est = {
        "projectTypeId": "staticsite", "complexity": "simple", "timeline": "standard", "pagesCount": 5,
        "selections": {"staticpage": True, "not-a-real-item": True}, "low": 1, "high": 2,
    }
    r = client.post("/api/public/requests", json=_payload(estimate=est, source="website-calculator"))
    assert r.status_code == 201
    saved = db.session.get(QuoteRequest, r.get_json()["id"])
    assert saved.source == "website-calculator"
    assert saved.estimate["selections"] == {"staticpage": True}
    assert saved.estimate["total"] == 1250  # 250 x 5 pages, client's low/high ignored
    assert saved.estimate["low"] < 1250 < saved.estimate["high"]


def test_request_without_estimate_still_works(client):
    r = client.post("/api/public/requests", json=_payload())
    assert r.status_code == 201
    assert db.session.get(QuoteRequest, r.get_json()["id"]).estimate is None


def test_honeypot_is_silently_accepted_and_not_saved(client):
    r = client.post("/api/public/requests", json=_payload(website="http://spam"))
    assert r.status_code == 201
    assert QuoteRequest.query.count() == 0


def test_site_key_skips_ip_rate_limit():
    class LimitedConfig(TestConfig):
        RATELIMIT_ENABLED = True
        SITE_API_KEY = "shared-secret"

    app = create_app(LimitedConfig)
    with app.test_client() as c, app.app_context():
        codes = [c.post("/api/public/requests", json=_payload(), headers={"X-Site-Key": "shared-secret"}).status_code for _ in range(7)]
        assert codes == [201] * 7
        anon = [c.post("/api/public/requests", json=_payload()).status_code for _ in range(7)]
        assert 429 in anon
        wrong = c.post("/api/public/requests", json=_payload(), headers={"X-Site-Key": "nope"})
        assert wrong.status_code == 429


def test_marketing_consent_is_explicit_and_channel_specific(client):
    missing = client.post("/api/public/marketing/subscribe", json={
        "fullName": "Jane Client", "email": "jane@example.com", "phone": "302-555-0123",
        "smsConsent": False, "emailConsent": False,
    })
    assert missing.status_code == 400
    assert MarketingLead.query.count() == 0

    response = client.post("/api/public/marketing/subscribe", json={
        "fullName": "Jane Client", "email": "jane@example.com", "phone": "302-555-0123",
        "smsConsent": True, "emailConsent": False, "source": "website-quote-form",
        "sourceUrl": "https://vandjwebdesign.com/get-a-quote",
    })
    assert response.status_code == 201
    lead = MarketingLead.query.one()
    assert lead.phone_e164 == "+13025550123"
    assert lead.sms_status == "OPTED_IN"
    assert lead.email_status == "PENDING"
    event = ConsentAuditLog.query.one()
    assert event.channel == "SMS" and event.action == "OPT_IN"
    assert "Consent is not a condition of purchase" in event.consent_text_snapshot


def test_preference_center_creates_suppression_for_unknown_contact(client):
    response = client.post("/api/public/marketing/unsubscribe", json={
        "email": "never-seen@example.com", "channel": "EMAIL",
        "sourceUrl": "https://vandjwebdesign.com/preferences",
    })
    assert response.status_code == 200
    lead = MarketingLead.query.one()
    assert lead.email_status == "OPTED_OUT"
    assert ConsentAuditLog.query.one().method == "WEB_PREFERENCE_CENTER"


def test_sms_stop_and_help_are_recorded(client):
    stop = client.post("/api/public/marketing/webhooks/sms/inbound", data={
        "From": "+13025550123", "Body": " stop ",
    })
    assert stop.status_code == 200
    assert "unsubscribed" in stop.get_data(as_text=True)
    lead = MarketingLead.query.one()
    assert lead.sms_status == "OPTED_OUT"

    help_response = client.post("/api/public/marketing/webhooks/sms/inbound", data={
        "From": "+13025550123", "Body": "HELP", "OptOutType": "HELP",
    })
    assert help_response.status_code == 200
    assert "<Message>" not in help_response.get_data(as_text=True)  # Twilio Advanced Opt-Out already replied.
    assert [e.action for e in ConsentAuditLog.query.order_by(ConsentAuditLog.id)] == ["OPT_OUT", "HELP_REQUEST"]


def test_consent_audit_log_cannot_be_changed_or_deleted(client):
    client.post("/api/public/marketing/subscribe", json={
        "phone": "+13025550123", "smsConsent": True, "emailConsent": False,
    })
    event = ConsentAuditLog.query.one()
    event.action = "OPT_OUT"
    with pytest.raises(ValueError, match="append-only"):
        db.session.commit()
    db.session.rollback()


def test_sms_webhook_rejects_invalid_signature_and_accepts_valid_signature():
    class SignedConfig(TestConfig):
        REQUIRE_TWILIO_SIGNATURE = True
        TWILIO_AUTH_TOKEN = "test-auth-token"
        TWILIO_WEBHOOK_URL = "https://quotes.example.test/api/public/marketing/webhooks/sms/inbound"

    app = create_app(SignedConfig)
    payload = {"From": "+13025550123", "Body": "STOP"}
    with app.test_client() as signed_client, app.app_context():
        rejected = signed_client.post("/api/public/marketing/webhooks/sms/inbound", data=payload)
        assert rejected.status_code == 403
        signature = RequestValidator(SignedConfig.TWILIO_AUTH_TOKEN).compute_signature(
            SignedConfig.TWILIO_WEBHOOK_URL, payload
        )
        accepted = signed_client.post(
            "/api/public/marketing/webhooks/sms/inbound", data=payload,
            headers={"X-Twilio-Signature": signature},
        )
        assert accepted.status_code == 200
        assert MarketingLead.query.one().sms_status == "OPTED_OUT"
