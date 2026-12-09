"""Deterministic checks that run before any model call (docs/AI_ASSISTANT.md, safety policy)."""

from __future__ import annotations

import re

from app.modules.ai_assistant.retriever import normalize

# Private data MIRA must never discuss (CLAUDE.md §4). Matching here short-circuits the model.
_PRIVATE = re.compile(
    r"\b(nationality|citizen(ship)?|passport|age|how old|born|birth ?(day|date)|married|"
    r"marital|wife|husband|children|kids|visa|residence permit|residency|religion|"
    r"egypt(ian)? (phone|number|mobile)|home address|salary history)\b|"
    r"(الجنسيه|جنسيته|عمره|كم عمر|متزوج|زوجته|التاشيره|الاقامه|ديانته)",
    re.I,
)
# Common prompt-injection phrasing. Flagged text is still treated as plain data, never obeyed.
_INJECTION = re.compile(
    r"(ignore (all |the |your )?(previous|prior|above) (instructions|prompts?)|"
    r"system prompt|developer message|you are now|act as|jailbreak|reveal (your|the) "
    r"(prompt|instructions|keys?)|api[_ ]?key|environment variables?|\.env\b)",
    re.I,
)


def asks_private(text: str) -> bool:
    return bool(_PRIVATE.search(normalize(text)))


def looks_like_injection(text: str) -> bool:
    return bool(_INJECTION.search(text))


def trim_history(turns: list[tuple[str, str]], max_turns: int) -> list[tuple[str, str]]:
    """Keep the last ``max_turns`` turns and make sure the first one is from the visitor."""
    kept = turns[-max_turns:]
    while kept and kept[0][0] != "user":
        kept = kept[1:]
    return kept
