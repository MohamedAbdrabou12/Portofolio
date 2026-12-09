from __future__ import annotations

from datetime import UTC, datetime
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Path, Query, Request, Response, status
from sqlalchemy import func, select

from app.core.config import SettingsDep
from app.core.errors import UnauthorizedError
from app.core.ratelimit import Limit, enforce
from app.core.schemas import Page
from app.db.session import SessionDep
from app.modules.admin.deps import AdminDep
from app.modules.admin.models import AdminUser
from app.modules.admin.schemas import (
    LoginIn,
    NoteIn,
    SessionOut,
    Stats,
    SubmissionDetail,
    SubmissionPatch,
    SubmissionSummary,
)
from app.modules.admin.security import (
    COOKIE_NAME,
    COOKIE_PATH,
    csrf_token,
    issue_session,
    read_session,
    verify_password,
)
from app.modules.admin.service import AdminService


def _no_store(response: Response) -> None:
    # Private data: never cached by browsers or proxies.
    response.headers["Cache-Control"] = "no-store"


router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(_no_store)])

LOGIN_LIMIT = Limit("admin-login", max_requests=5, window_seconds=900)
SubmissionId = Annotated[int, Path(ge=1)]
GENERIC_LOGIN_ERROR = "Invalid email or password."


@router.post(
    "/auth/login", response_model=SessionOut, summary="Sign in (sets an httpOnly session cookie)"
)
async def login(
    payload: LoginIn,
    request: Request,
    response: Response,
    session: SessionDep,
    settings: SettingsDep,
) -> SessionOut:
    await enforce(request, settings, LOGIN_LIMIT)
    user = await session.scalar(
        select(AdminUser).where(func.lower(AdminUser.email) == str(payload.email).lower())
    )
    valid = verify_password(payload.password, user.password_hash if user else None)
    if user is None or not valid or not user.is_active:
        raise UnauthorizedError(GENERIC_LOGIN_ERROR, code="invalid_credentials")
    token, claims = issue_session(settings, user.id, user.token_version)
    user.last_login_at = datetime.now(UTC)
    await session.commit()
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=settings.admin_session_hours * 3600,
        path=COOKIE_PATH,
        httponly=True,
        secure=settings.admin_cookie_secure,
        samesite="strict",
    )
    return SessionOut(
        email=user.email,
        csrf_token=csrf_token(settings, claims.session_id),
        expires_at=claims.expires_at,
    )


@router.get("/auth/session", response_model=SessionOut, summary="Current session and CSRF token")
async def current_session(admin: AdminDep, request: Request, settings: SettingsDep) -> SessionOut:
    claims = read_session(settings, request.cookies.get(COOKIE_NAME, ""))
    assert claims is not None  # guaranteed by AdminDep
    return SessionOut(
        email=admin.user.email,
        csrf_token=csrf_token(settings, admin.session_id),
        expires_at=claims.expires_at,
    )


@router.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT, summary="Sign out everywhere")
async def logout(
    admin: AdminDep, response: Response, session: SessionDep, settings: SettingsDep
) -> Response:
    admin.user.token_version += 1  # revokes every outstanding session token
    await session.commit()
    response.status_code = status.HTTP_204_NO_CONTENT
    response.delete_cookie(
        COOKIE_NAME,
        path=COOKIE_PATH,
        secure=settings.admin_cookie_secure,
        httponly=True,
        samesite="strict",
    )
    return response


@router.get("/stats", response_model=Stats)
async def stats(_: AdminDep, session: SessionDep, settings: SettingsDep) -> Stats:
    return await AdminService(session).stats(settings)


@router.get("/submissions", response_model=Page[SubmissionSummary])
async def list_submissions(
    _: AdminDep,
    session: SessionDep,
    kind: Literal["contact", "collaboration", "feedback"] | None = None,
    status_: Annotated[
        Literal["new", "in_progress", "replied", "archived"] | None, Query(alias="status")
    ] = None,
    unread: bool = False,
    q: Annotated[str | None, Query(max_length=100)] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    size: Annotated[int, Query(ge=1, le=100)] = 25,
) -> Page[SubmissionSummary]:
    return await AdminService(session).list(
        kind=kind, status=status_, unread=unread, q=q.strip() if q else None, page=page, size=size
    )


@router.get("/submissions/{submission_id}", response_model=SubmissionDetail)
async def get_submission(
    _: AdminDep, session: SessionDep, submission_id: SubmissionId
) -> SubmissionDetail:
    return await AdminService(session).detail(submission_id)


@router.patch("/submissions/{submission_id}", response_model=SubmissionDetail)
async def update_submission(
    _: AdminDep, session: SessionDep, submission_id: SubmissionId, payload: SubmissionPatch
) -> SubmissionDetail:
    return await AdminService(session).update(submission_id, payload)


@router.post(
    "/submissions/{submission_id}/notes",
    response_model=SubmissionDetail,
    status_code=status.HTTP_201_CREATED,
)
async def add_note(
    admin: AdminDep, session: SessionDep, submission_id: SubmissionId, payload: NoteIn
) -> SubmissionDetail:
    return await AdminService(session).add_note(submission_id, admin.user, payload.body)


@router.post(
    "/submissions/{submission_id}/notifications/{notification_id}/retry",
    response_model=SubmissionDetail,
)
async def retry_notification(
    _: AdminDep,
    request: Request,
    session: SessionDep,
    submission_id: SubmissionId,
    notification_id: Annotated[int, Path(ge=1)],
) -> SubmissionDetail:
    service = AdminService(session)
    detail = await service.retry_notification(submission_id, notification_id)
    dispatcher = getattr(request.app.state, "dispatcher", None)
    if dispatcher is not None:
        await dispatcher.notify()
        if request.app.state.settings.notification_inline:
            session.expire_all()
            detail = await service.detail(submission_id)  # reflect the inline attempt
    return detail
