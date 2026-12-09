"""Pure-Python BM25 over MIRA's passages (ADR-007), with light Arabic normalization."""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass

from app.modules.ai_assistant.knowledge import Passage

_TOKEN = re.compile(r"[a-z0-9+#.]+|[ء-ي٠-٩]+")
_AR_DIACRITICS = re.compile(r"[ً-ٰٟـ]")
_STOP = frozenset(
    "a an and are as at be by can do does for from has have he his how i in is it its me my "
    "of on or so tell than that the their them there this to was what when where which who "
    "why will with you your about any best".split()
    + "في من على إلى عن ما هل هو هي التي الذي و او أو".split()
)
# Curated synonyms (ADR-007): BM25 is weak on paraphrase, so common intents share terms.
_SYNONYMS = {
    "hire": ["contact", "work", "collaboration"],
    "hiring": ["contact", "work", "collaboration"],
    "freelance": ["collaboration", "project", "inquiry"],
    "resume": ["cv"],
    "cv": ["resume"],
    "job": ["experience", "work"],
    "jobs": ["experience", "work"],
    "worked": ["experience"],
    "studied": ["education", "training"],
    "study": ["education", "training"],
    "certificate": ["certificate", "education"],
    "built": ["project", "built", "platform"],
    "site": ["platform", "website"],
    "website": ["platform", "site"],
    "assistant": ["mira"],
    "chatbot": ["mira", "assistant"],
    "tech": ["stack", "skills"],
    "technologies": ["stack", "skills"],
    "ai": ["ai", "claude", "llm", "rag"],
    "rates": ["availability", "rates"],
    "price": ["rates"],
    "salary": ["rates"],
    "مشاريع": ["project"],
    "مشروع": ["project"],
    "خبرة": ["experience"],
    "خبرات": ["experience"],
    "تواصل": ["contact"],
    "مهارات": ["skills"],
    "تعليم": ["education"],
    "السيرة": ["cv"],
    "سيرة": ["cv"],
    "موقع": ["site", "platform"],
    "منصة": ["platform"],
    "بني": ["built", "platform"],
    "بناء": ["built", "platform"],
    "توظيف": ["hire", "contact", "collaboration"],
    "دراسة": ["education"],
    "درس": ["education"],
    "شهادات": ["certificate", "education"],
    "ذكاء": ["ai"],
    "اصطناعي": ["ai"],
    "مساعد": ["mira", "assistant"],
}


def _norm_key(word: str) -> str:
    word = normalize(word)
    return word[2:] if len(word) > 4 and word.startswith("ال") else word


def normalize(text: str) -> str:
    text = _AR_DIACRITICS.sub("", text.lower())
    return (
        text.replace("أ", "ا")
        .replace("إ", "ا")
        .replace("آ", "ا")
        .replace("ى", "ي")
        .replace("ة", "ه")
    )


def tokenize(text: str) -> list[str]:
    tokens = []
    for t in _TOKEN.findall(normalize(text)):
        t = t.strip(".")
        if len(t) < 2 or t in _STOP:
            continue
        # Arabic: drop the definite article so "المشاريع" matches "مشاريع".
        if len(t) > 4 and t.startswith("ال") and "؀" <= t[0] <= "ۿ":
            t = t[2:]
        tokens.append(t)
    return tokens


_SYNONYMS_NORM = {_norm_key(k): v for k, v in _SYNONYMS.items()}


@dataclass(frozen=True)
class Hit:
    passage: Passage
    score: float


class BM25Retriever:
    def __init__(self, passages: list[Passage], k1: float = 1.4, b: float = 0.75) -> None:
        self.passages = passages
        self.k1, self.b = k1, b
        self._docs = [
            Counter(
                tokenize(f"{p.title} {p.text} {p.text_ar or ''} {' '.join(p.keywords)}")
                + tokenize(p.title)  # titles count twice
            )
            for p in passages
        ]
        self._lens = [sum(d.values()) for d in self._docs]
        self._avg = sum(self._lens) / max(1, len(self._lens))
        df: Counter[str] = Counter()
        for d in self._docs:
            df.update(d.keys())
        n = len(self._docs)
        self._idf = {t: math.log(1 + (n - f + 0.5) / (f + 0.5)) for t, f in df.items()}

    def _expand(self, query: str) -> list[str]:
        terms = tokenize(query)
        for t in list(terms):
            terms.extend(_SYNONYMS_NORM.get(t, []))
        return terms

    def search(self, query: str, k: int = 4) -> list[Hit]:
        terms = self._expand(query)
        if not terms:
            return []
        scores = []
        for i, doc in enumerate(self._docs):
            s = 0.0
            norm = self.k1 * (1 - self.b + self.b * self._lens[i] / self._avg)
            for t in terms:
                f = doc.get(t)
                if f:
                    s += self._idf[t] * f * (self.k1 + 1) / (f + norm)
            if s > 0:
                scores.append(Hit(self.passages[i], s))
        scores.sort(key=lambda h: h.score, reverse=True)
        return scores[:k]
