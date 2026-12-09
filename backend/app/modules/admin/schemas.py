from __future__ import annotations

from datetime import datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

from app.core.schemas import StrictModel

Status = Literal["new", "in_progress", "replied", "archived"]
Kind = Literal["contact", "collaboration", "feedback"]


class LoginIn(StrictModel):
    email: EmailStr
    password: Annotated[str, Field(min_length=1, max_length=200)]


class SessionOut(BaseModel):
    email: str
    csrf_token: str
    expires_at: datetime


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    channel: str
    recipient: str
    status: str
    attempts: int
    last_error: str | None
    next_attempt_at: datetime | None
    sent_at: datetime | None
    provider: str | None
    created_at: datetime


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    body: str
    created_at: datetime
    author_email: str | None = None


class SubmissionSummary(BaseModel):
    id: int
    kind: str
    status: str
    name: str | None
    email: str | None
    subject: str | None
    preview: str
    created_at: datetime
    read: bool
    notification_status: str | None


class SubmissionDetail(SubmissionSummary):
    message: str
    details: dict[str, Any]
    read_at: datetime | None
    updated_at: datetime
    notes: list[NoteOut]
    notifications: list[NotificationOut]


class SubmissionPatch(StrictModel):
    status: Status | None = None
    read: bool | None = None


class NoteIn(StrictModel):
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]


class Stats(BaseModel):
    total: int
    unread: int
    by_kind: dict[str, int]
    by_status: dict[str, int]
    notifications: dict[str, int]
    email_provider: str
