"""Submission input schemas: one discriminated union for contact, collaboration and feedback."""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Literal

from pydantic import EmailStr, Field, StringConstraints, model_validator

from app.core.schemas import StrictModel

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
Subject = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=160)]
Message = Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=5000)]
Short = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]


class _AntiSpam(StrictModel):
    # Honeypot: invisible to humans, so any value means a bot.
    website: Annotated[str, Field(max_length=200)] = ""
    # Milliseconds the form was open before submit (humans need a few seconds).
    elapsed_ms: Annotated[int, Field(ge=0, le=86_400_000)] = 0
    locale: Literal["en", "ar"] = "en"

    @model_validator(mode="before")
    @classmethod
    def _no_nul(cls, data: object) -> object:
        if isinstance(data, dict) and any(
            isinstance(v, str) and "\x00" in v for v in data.values()
        ):
            raise ValueError("invalid characters")
        return data


class ContactIn(_AntiSpam):
    kind: Literal["contact"]
    name: Name
    email: EmailStr
    subject: Subject
    message: Message


class CollaborationIn(_AntiSpam):
    kind: Literal["collaboration"]
    name: Name
    email: EmailStr
    company: Short | None = None
    project_type: Literal[
        "web_app", "backend_api", "frontend", "ai_integration", "consulting", "other"
    ]
    budget: Literal["undisclosed", "lt_1k", "1k_5k", "5k_15k", "gt_15k"] = "undisclosed"
    timeline: Literal["flexible", "lt_1m", "1_3m", "gt_3m"] = "flexible"
    message: Message


class FeedbackIn(_AntiSpam):
    kind: Literal["feedback"]
    rating: Annotated[int, Field(ge=1, le=5)] | None = None
    message: Message
    email: EmailStr | None = None
    page: Annotated[str, StringConstraints(max_length=200, pattern=r"^/[\w\-/]*$")] | None = None


SubmissionIn = Annotated[ContactIn | CollaborationIn | FeedbackIn, Field(discriminator="kind")]


class SubmissionReceipt(StrictModel):
    id: int | None
    kind: Literal["contact", "collaboration", "feedback"]
    status: Literal["received"]
    received_at: datetime
