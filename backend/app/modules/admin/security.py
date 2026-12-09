"""Password hashing, session tokens and CSRF tokens for the admin dashboard (ADR-016)."""

from __future__ import annotations

import hashlib
import hmac
import secrets
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import bcrypt
import jwt

from app.core.config import Settings

COOKIE_NAME = "mai_admin"
COOKIE_PATH = "/api/v1/admin"
CSRF_HEADER = "X-CSRF-Token"
MIN_PASSWORD_LENGTH = 12
_ALGORITHM = "HS256"
_AUDIENCE = "mohamed-ai-admin"

# A real hash of a random value: lets login spend the same time whether or not the email exists.
_DUMMY_HASH = bcrypt.hashpw(secrets.token_bytes(16), bcrypt.gensalt(rounds=12))


def validate_password(password: str) -> None:
    if len(password) < MIN_PASSWORD_LENGTH:
        raise ValueError(f"Password must be at least {MIN_PASSWORD_LENGTH} characters.")
    if len(password.encode()) > 72:
        # bcrypt only uses the first 72 bytes; reject instead of silently truncating.
        raise ValueError("Password must be at most 72 bytes.")


def hash_password(password: str) -> str:
    validate_password(password)
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()


def verify_password(password: str, password_hash: str | None) -> bool:
    candidate = password.encode()[:72]
    if not password_hash:
        bcrypt.checkpw(candidate, _DUMMY_HASH)
        return False
    try:
        return bcrypt.checkpw(candidate, password_hash.encode())
    except ValueError:
        return False


@dataclass(frozen=True)
class SessionClaims:
    admin_id: int
    version: int
    session_id: str
    expires_at: datetime


def issue_session(settings: Settings, admin_id: int, version: int) -> tuple[str, SessionClaims]:
    now = datetime.now(UTC)
    claims = SessionClaims(
        admin_id=admin_id,
        version=version,
        session_id=secrets.token_urlsafe(16),
        expires_at=now + timedelta(hours=settings.admin_session_hours),
    )
    token = jwt.encode(
        {
            "sub": str(admin_id),
            "ver": version,
            "sid": claims.session_id,
            "aud": _AUDIENCE,
            "iat": now,
            "exp": claims.expires_at,
        },
        settings.jwt_secret.get_secret_value(),
        algorithm=_ALGORITHM,
    )
    return token, claims


def read_session(settings: Settings, token: str) -> SessionClaims | None:
    try:
        data = jwt.decode(
            token,
            settings.jwt_secret.get_secret_value(),
            algorithms=[_ALGORITHM],
            audience=_AUDIENCE,
            options={"require": ["sub", "ver", "sid", "exp", "aud"]},
        )
        return SessionClaims(
            admin_id=int(data["sub"]),
            version=int(data["ver"]),
            session_id=str(data["sid"]),
            expires_at=datetime.fromtimestamp(int(data["exp"]), UTC),
        )
    except (jwt.PyJWTError, ValueError, KeyError):
        return None


def csrf_token(settings: Settings, session_id: str) -> str:
    """Bound to the session: a token from one session is useless in another."""
    key = settings.jwt_secret.get_secret_value().encode()
    return hmac.new(key, f"csrf:{session_id}".encode(), hashlib.sha256).hexdigest()


def csrf_valid(settings: Settings, session_id: str, presented: str | None) -> bool:
    return bool(presented) and hmac.compare_digest(
        csrf_token(settings, session_id), presented or ""
    )
