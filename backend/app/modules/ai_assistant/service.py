"""MIRA orchestration: guardrails -> retrieval -> provider -> sourced, action-safe reply."""

from __future__ import annotations

import datetime as dt
import json
import logging
from dataclasses import dataclass

from app.core.config import Settings
from app.core.ratelimit import Store
from app.modules.ai_assistant.guardrails import (
    asks_private,
    looks_like_injection,
    trim_history,
)
from app.modules.ai_assistant.knowledge import build_passages
from app.modules.ai_assistant.providers import (
    OFFLINE_TEXT,
    AnthropicProvider,
    LLMProvider,
    OfflineProvider,
    ProviderError,
)
from app.modules.ai_assistant.retriever import BM25Retriever
from app.modules.ai_assistant.schemas import ChatIn, ChatOut, Source
from app.modules.ai_assistant.tools import Toolbox

logger = logging.getLogger("app.mira")

MIN_SCORE = 1.0


@dataclass
class Mira:
    settings: Settings
    retriever: BM25Retriever
    toolbox: Toolbox
    offline: OfflineProvider
    llm: LLMProvider | None

    @classmethod
    def build(cls, settings: Settings, llm: LLMProvider | None = None) -> Mira:
        passages = build_passages(settings.content_dir, settings.knowledge_dir)
        profile = json.loads((settings.content_dir / "profile.json").read_text(encoding="utf-8"))
        titles = {p.id.split(":", 1)[1]: p.title for p in passages if p.id.startswith("project:")}
        if llm is None and settings.llm_provider == "anthropic":
            llm = AnthropicProvider(settings)
        return cls(
            settings=settings,
            retriever=BM25Retriever(passages),
            toolbox=Toolbox(profile, titles),
            offline=OfflineProvider(),
            llm=llm,
        )

    async def _within_budget(self, store: Store) -> bool:
        day = dt.datetime.now(dt.UTC).strftime("%Y%m%d")
        try:
            count, _ = await store.hit(f"mira:llm:{day}", 86_400)
        except Exception:
            logger.warning("mira_budget_store_error")
            return False  # fail closed: no unmetered model spend
        return count <= self.settings.mira_daily_llm_budget

    async def chat(self, payload: ChatIn, store: Store) -> ChatOut:
        locale = payload.locale
        history = trim_history(
            [(t.role, t.content) for t in payload.messages], self.settings.mira_max_history
        )
        if not history or history[-1][0] != "user":
            history = [("user", payload.messages[-1].content)]
        question = history[-1][1][: self.settings.mira_max_input_chars]
        history[-1] = ("user", question)

        if asks_private(question):
            t = OFFLINE_TEXT["ar" if locale == "ar" else "en"]
            return ChatOut(reply=t["private"], sources=[], actions=[], mode="offline")
        if looks_like_injection(question):
            # Still answered as data, but logged so abuse patterns are visible (no content logged).
            logger.info("mira_injection_flagged")

        # Retrieve with a little conversational context so follow-ups ("and its stack?") work.
        previous_user = next((t for r, t in reversed(history[:-1]) if r == "user"), "")
        hits = [
            h
            for h in self.retriever.search(f"{question} {previous_user[:200]}", k=4)
            if h.score >= MIN_SCORE
        ]
        sources = list(
            {h.passage.url: Source(title=h.passage.title, url=h.passage.url) for h in hits}.values()
        )[:3]

        if self.llm is not None and await self._within_budget(store):
            try:
                result = await self.llm.answer(history, hits, locale, self.toolbox)
                return ChatOut(
                    reply=result.reply, sources=sources, actions=result.actions, mode="llm"
                )
            except ProviderError as exc:
                logger.warning("mira_llm_fallback", extra={"reason": str(exc)})
        result = await self.offline.answer(history, hits, locale, self.toolbox)
        return ChatOut(reply=result.reply, sources=sources, actions=result.actions, mode="offline")
