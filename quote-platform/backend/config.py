import os
from dotenv import load_dotenv

load_dotenv()


def _db_url():
    url = os.environ.get("DATABASE_URL", "sqlite:///quotes.db")
    # Some hosts (Heroku/Render) still hand out postgres:// URLs.
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    return url


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-change-me")
    SQLALCHEMY_DATABASE_URI = _db_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_EXPIRES_HOURS = int(os.environ.get("JWT_EXPIRES_HOURS", "12"))
    CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "*").split(",") if o.strip()]
    RATELIMIT_STORAGE_URI = os.environ.get("RATELIMIT_STORAGE_URI", "memory://")
    # Shared secret for the vandjwebdesign.com website's server. Requests carrying it in the
    # X-Site-Key header skip the per-IP limit here, because the website rate-limits each visitor itself.
    SITE_API_KEY = os.environ.get("SITE_API_KEY", "")
    FRONTEND_DIST = os.environ.get("FRONTEND_DIST", "")
    TWILIO_AUTH_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "")
    TWILIO_WEBHOOK_URL = os.environ.get("TWILIO_WEBHOOK_URL", "")
    REQUIRE_TWILIO_SIGNATURE = os.environ.get("REQUIRE_TWILIO_SIGNATURE", "true").lower() == "true"
