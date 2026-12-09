from __future__ import annotations

from datetime import UTC, datetime

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute, selectinload

from app.core.config import Settings
from app.core.errors import AppError, NotFoundError
from app.core.schemas import Page
from app.modules.admin.models import AdminNote, AdminUser
from app.modules.admin.schemas import (
    NoteOut,
    NotificationOut,
    Stats,
    SubmissionDetail,
    SubmissionPatch,
    SubmissionSummary,
)
from app.modules.contact.models import Submission
from app.modules.notifications.models import Notification


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _summary(s: Submission) -> SubmissionSummary:
    last = s.notifications[-1] if s.notifications else None
    preview = " ".join(s.message.split())
    return SubmissionSummary(
        id=s.id,
        kind=s.kind,
        status=s.status,
        name=s.name,
        email=s.email,
        subject=s.subject,
        preview=preview[:140] + ("…" if len(preview) > 140 else ""),
        created_at=s.created_at,
        read=s.read_at is not None,
        notification_status=last.status if last else None,
    )


def _detail(s: Submission) -> SubmissionDetail:
    return SubmissionDetail(
        **_summary(s).model_dump(),
        message=s.message,
        details=s.details or {},
        read_at=s.read_at,
        updated_at=s.updated_at,
        notes=[
            NoteOut(
                id=n.id,
                body=n.body,
                created_at=n.created_at,
                author_email=n.author.email if n.author else None,
            )
            for n in s.notes
        ],
        notifications=[NotificationOut.model_validate(n) for n in s.notifications],
    )


class AdminService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def _get(self, submission_id: int) -> Submission:
        s = await self.session.scalar(
            select(Submission)
            .where(Submission.id == submission_id)
            .options(
                selectinload(Submission.notifications),
                selectinload(Submission.notes).selectinload(AdminNote.author),
            )
        )
        if s is None:
            raise NotFoundError("Submission not found.", details={"id": submission_id})
        return s

    async def list(
        self,
        *,
        kind: str | None,
        status: str | None,
        unread: bool,
        q: str | None,
        page: int,
        size: int,
    ) -> Page[SubmissionSummary]:
        conditions = []
        if kind:
            conditions.append(Submission.kind == kind)
        if status:
            conditions.append(Submission.status == status)
        else:
            conditions.append(Submission.status != "archived")  # the inbox hides archived items
        if unread:
            conditions.append(Submission.read_at.is_(None))
        if q:
            pattern = f"%{_escape_like(q.lower())}%"
            conditions.append(
                or_(
                    *(
                        func.lower(func.coalesce(col, "")).like(pattern, escape="\\")
                        for col in (
                            Submission.name,
                            Submission.email,
                            Submission.subject,
                            Submission.message,
                        )
                    )
                )
            )
        total = (
            await self.session.scalar(
                select(func.count()).select_from(Submission).where(*conditions)
            )
            or 0
        )
        rows = await self.session.scalars(
            select(Submission)
            .where(*conditions)
            .options(selectinload(Submission.notifications))
            .order_by(Submission.created_at.desc(), Submission.id.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        return Page(items=[_summary(s) for s in rows], total=total, page=page, size=size)

    async def detail(self, submission_id: int) -> SubmissionDetail:
        return _detail(await self._get(submission_id))

    async def update(self, submission_id: int, patch: SubmissionPatch) -> SubmissionDetail:
        s = await self._get(submission_id)
        if patch.status is not None:
            s.status = patch.status
        if patch.read is not None:
            s.read_at = (s.read_at or datetime.now(UTC)) if patch.read else None
        await self.session.commit()
        return _detail(await self._get(submission_id))

    async def add_note(self, submission_id: int, author: AdminUser, body: str) -> SubmissionDetail:
        s = await self._get(submission_id)
        self.session.add(AdminNote(submission_id=s.id, author_id=author.id, body=body))
        await self.session.commit()
        self.session.expire(s)
        return _detail(await self._get(submission_id))

    async def retry_notification(
        self, submission_id: int, notification_id: int
    ) -> SubmissionDetail:
        notification = await self.session.get(Notification, notification_id)
        if notification is None or notification.submission_id != submission_id:
            raise NotFoundError("Notification not found.", details={"id": notification_id})
        if notification.status != "failed":
            raise AppError(
                "Only failed notifications can be retried.", code="not_retryable", status_code=409
            )
        notification.status = "pending"
        notification.next_attempt_at = None
        notification.attempts = 0
        notification.last_error = None
        await self.session.commit()
        s = await self._get(submission_id)
        self.session.expire(s)
        return _detail(await self._get(submission_id))

    async def stats(self, settings: Settings) -> Stats:
        async def grouped(column: InstrumentedAttribute[str]) -> dict[str, int]:
            rows = await self.session.execute(select(column, func.count()).group_by(column))
            return {str(k): int(v) for k, v in rows.all()}

        total = await self.session.scalar(select(func.count()).select_from(Submission)) or 0
        unread = (
            await self.session.scalar(
                select(func.count())
                .select_from(Submission)
                .where(Submission.read_at.is_(None), Submission.status != "archived")
            )
            or 0
        )
        return Stats(
            total=total,
            unread=unread,
            by_kind=await grouped(Submission.kind),
            by_status=await grouped(Submission.status),
            notifications=await grouped(Notification.status),
            email_provider=settings.email_provider,
        )
