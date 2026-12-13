import json
import os

from werkzeug.security import generate_password_hash

from extensions import db
from models import AdminUser, RateCard

SEED_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_data.json")


def load_seed():
    with open(SEED_PATH, encoding="utf-8") as f:
        return json.load(f)


def ensure_rate_card():
    if not RateCard.query.first():
        db.session.add(RateCard(data=load_seed()))
        db.session.commit()


def reset_rate_card():
    row = RateCard.query.first()
    if row:
        row.data = load_seed()
    else:
        db.session.add(RateCard(data=load_seed()))
    db.session.commit()


def ensure_superadmin():
    email = (os.environ.get("ADMIN_EMAIL") or "").strip().lower()
    password = os.environ.get("ADMIN_PASSWORD") or ""
    if not email or not password or AdminUser.query.first():
        return
    db.session.add(AdminUser(
        email=email,
        name=os.environ.get("ADMIN_NAME", ""),
        password_hash=generate_password_hash(password),
        role="superadmin",
    ))
    db.session.commit()
