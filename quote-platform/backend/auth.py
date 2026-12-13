import datetime as dt
from functools import wraps

import jwt
from flask import request, jsonify, current_app, g

from extensions import db
from models import AdminUser


def create_token(user):
    payload = {
        "sub": str(user.id),
        "role": user.role,
        "exp": dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=current_app.config["JWT_EXPIRES_HOURS"]),
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def _current_user():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    try:
        payload = jwt.decode(header[7:], current_app.config["SECRET_KEY"], algorithms=["HS256"])
        return db.session.get(AdminUser, int(payload["sub"]))
    except (jwt.PyJWTError, KeyError, ValueError):
        return None


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _current_user()
        if not user:
            return jsonify(error="Authentication required."), 401
        g.admin = user
        return fn(*args, **kwargs)
    return wrapper


def require_superadmin(fn):
    @wraps(fn)
    @require_admin
    def wrapper(*args, **kwargs):
        if g.admin.role != "superadmin":
            return jsonify(error="Super admin access required."), 403
        return fn(*args, **kwargs)
    return wrapper
