from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

from app.core.schemas import StrictModel

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class ChatTurn(StrictModel):
    role: Literal["user", "assistant"]
    content: Text


class ChatIn(StrictModel):
    messages: list[ChatTurn] = Field(min_length=1, max_length=20)
    locale: Literal["en", "ar"] = "en"
    # The page the visitor is on, so "this project" can be resolved. Site paths only.
    page: Annotated[str, StringConstraints(pattern=r"^/[a-z0-9/#-]{0,80}$")] | None = None


class Source(BaseModel):
    title: str
    url: str


class Action(BaseModel):
    """A proposed action. The visitor must click it; MIRA never executes anything (ADR-008)."""

    type: Literal["navigate", "open_url", "download_cv", "open_form"]
    label: str
    href: str
    kind: Literal["contact", "collaboration", "feedback"] | None = None
    draft: str | None = None


class ChatOut(BaseModel):
    reply: str
    sources: list[Source]
    actions: list[Action]
    mode: Literal["llm", "offline"]
    # Follow-up questions the widget offers as one-click chips.
    suggestions: list[str] = []
