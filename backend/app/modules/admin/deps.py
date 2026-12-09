"""Authentication and CSRF dependencies for /api/v1/admin (ADR-016)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Request

from app.core.config import SettingsDep
from app.core.errors import ForbiddenError, UnauthorizedError
from app.db.session import SessionDep
from app.modules.admin.models import AdminUser
from app.modules.admin.security import COOKIE_NAME, CSRF_HEADER, csrf_valid, read_session

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


@dataclass
class AdminContext:
    user: AdminUser
    session_id: str


async def current_admin(
    request: Request, session: SessionDep, settings: SettingsDep
) -> AdminContext:
    token = request.cookies.get(COOKIE_NAME)
    claims = read_session(settings, token) if token else None
    if claims is None:
        raise UnauthorizedError("Sign in required.")
    user = await session.get(AdminUser, claims.admin_id)
    if user is None or not user.is_active or user.token_version != claims.version:
        raise UnauthorizedError("Session expired. Sign in again.")
    if request.method not in SAFE_METHODS and not csrf_valid(
        settings, claims.session_id, request.headers.get(CSRF_HEADER)
    ):
        raise ForbiddenError("Missing or invalid CSRF token.", code="csrf_failed")
    return AdminContext(user=user, session_id=claims.session_id)


AdminDep = Annotated[AdminContext, Depends(current_admin)]
