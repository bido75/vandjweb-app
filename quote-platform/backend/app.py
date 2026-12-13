import os

import click
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from sqlalchemy import inspect, text
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import generate_password_hash

from config import Config
from extensions import db, limiter
from models import AdminUser
from seed import ensure_rate_card, ensure_superadmin, reset_rate_card
from routes.public import bp as public_bp
from routes.admin import bp as admin_bp
from routes.marketing import bp as marketing_bp


def create_app(config=Config):
    app = Flask(__name__, static_folder=None)
    app.config.from_object(config)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

    db.init_app(app)
    limiter.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    app.register_blueprint(public_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(marketing_bp)

    @app.get("/api/health")
    def health():
        return {"ok": True}

    @app.errorhandler(429)
    def too_many(_e):
        return jsonify(error="Too many attempts. Please wait a minute and try again."), 429

    @app.errorhandler(404)
    def not_found(_e):
        return jsonify(error="Not found."), 404

    with app.app_context():
        try:
            db.create_all()
            _add_missing_columns()
            ensure_rate_card()
            ensure_superadmin()
        except Exception:  # parallel workers may race on first boot
            db.session.rollback()

    _register_cli(app)
    _register_frontend(app)
    return app


def _add_missing_columns():
    """Tiny forward-only migration for columns added after the first release.
    db.create_all() never alters existing tables, so older databases need this."""
    cols = {c["name"] for c in inspect(db.engine).get_columns("quote_requests")}
    stmts = []
    if "estimate" not in cols:
        stmts.append("ALTER TABLE quote_requests ADD COLUMN estimate JSON")
    if "source" not in cols:
        stmts.append("ALTER TABLE quote_requests ADD COLUMN source VARCHAR(40) DEFAULT ''")
    if stmts:
        with db.engine.begin() as conn:
            for s in stmts:
                conn.execute(text(s))


def _register_cli(app):
    @app.cli.command("create-admin")
    @click.option("--email", prompt=True)
    @click.option("--name", default="")
    @click.option("--role", type=click.Choice(["admin", "superadmin"]), default="superadmin")
    @click.password_option()
    def create_admin(email, name, role, password):
        """Create an admin or super admin user."""
        email = email.strip().lower()
        if AdminUser.query.filter_by(email=email).first():
            raise click.ClickException("A user with that email already exists.")
        db.session.add(AdminUser(email=email, name=name, role=role, password_hash=generate_password_hash(password)))
        db.session.commit()
        click.echo(f"Created {role} {email}")

    @app.cli.command("reset-rate-card")
    def reset_card():
        """Restore the default rate card from seed_data.json."""
        reset_rate_card()
        click.echo("Rate card reset to defaults.")


def _register_frontend(app):
    dist = app.config.get("FRONTEND_DIST")
    if not dist:
        return
    dist = os.path.abspath(dist)
    if not os.path.isdir(dist):
        return

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def spa(path):
        if path.startswith("api/"):
            return jsonify(error="Not found."), 404
        if path and os.path.isfile(os.path.join(dist, path)):
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")


app = create_app()

if __name__ == "__main__":
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"
    app.run(debug=debug, port=int(os.getenv("PORT", "5000")), use_reloader=debug)
