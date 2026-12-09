"""MIRA's knowledge base: verified public facts only (docs/AI_ASSISTANT.md).

Passages are generated from content/*.json (the same source the site renders) and from the curated
markdown in backend/knowledge/. Nothing private is ever loaded: there is no private source to load.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from app.modules.projects.schemas import ProjectsFile


@dataclass(frozen=True)
class Passage:
    id: str
    title: str
    url: str
    text: str
    # Arabic text when the source has it; MIRA answers in the visitor's language when possible.
    text_ar: str | None = None
    # Extra search terms (not shown), e.g. a project's slug and stack.
    keywords: tuple[str, ...] = field(default_factory=tuple)

    def body(self, locale: str) -> str:
        return self.text_ar if locale == "ar" and self.text_ar else self.text


def _en(v: Any) -> str:
    return v.get("en", "") if isinstance(v, dict) else str(v or "")


def _ar(v: Any) -> str | None:
    return v.get("ar") if isinstance(v, dict) else None


def _join(items: list[Any], lang: str = "en") -> str:
    pick = _en if lang == "en" else (lambda x: _ar(x) or _en(x))
    return " ".join(p if p.endswith(".") else f"{p}." for p in (pick(i) for i in items) if p)


def _read(content_dir: Path, name: str) -> Any:
    return json.loads((content_dir / f"{name}.json").read_text(encoding="utf-8"))


def _profile(content_dir: Path) -> list[Passage]:
    p = _read(content_dir, "profile")
    c = p["contact"]
    roles = ", ".join(_en(r) for r in p["roles"])
    langs = ", ".join(f"{_en(x['name'])} ({_en(x['level'])})" for x in p["languages"])
    return [
        Passage(
            id="profile",
            title="Mohamed Abdrabou: profile",
            url="/about",
            text=(
                f"{_en(p['name'])} is a {roles} based in {_en(p['location'])}. "
                f"{_en(p['summary'])} {_en(p['availability'])}. Languages: {langs}."
            ),
            text_ar=(
                f"{_ar(p['name'])}: {_ar(p['title'])} مقيم في {_ar(p['location'])}. "
                f"{_ar(p['summary'])} {_ar(p['availability'])}."
            ),
            keywords=("about", "who", "mohamed", "profile", "bio", "summary", "languages"),
        ),
        Passage(
            id="contact",
            title="Contact details",
            url="/contact",
            text=(
                f"Email: {c['email']}. Phone and WhatsApp: {c['phoneDisplay']}. "
                f"LinkedIn: {c['linkedin']}. GitHub: {c['github']}. "
                f"The CV can be downloaded from {p['cv']}."
            ),
            keywords=(
                "contact",
                "email",
                "phone",
                "whatsapp",
                "linkedin",
                "github",
                "cv",
                "resume",
            ),
        ),
    ]


def _experience(content_dir: Path) -> list[Passage]:
    out = []
    for e in _read(content_dir, "experience")["experience"]:
        period = f"{e['start']} to {e['end'] or 'present'}"
        out.append(
            Passage(
                id=f"experience:{e['id']}",
                title=f"Experience: {_en(e['title'])}, {_en(e['org'])}",
                url="/experience",
                text=(
                    f"{_en(e['title'])} at {_en(e['org'])} ({_en(e['employment'])}, "
                    f"{_en(e['location'])}, {period}). {_en(e.get('context'))} "
                    f"{_join(e['highlights'])} Stack: {', '.join(e['stack'])}."
                ).replace("  ", " "),
                text_ar=(
                    f"{_ar(e['title']) or _en(e['title'])} في {_ar(e['org']) or _en(e['org'])}. "
                    f"{_join(e['highlights'], 'ar')}"
                ),
                keywords=("experience", "work", "job", "career", *e["stack"]),
            )
        )
    return out


def _education(content_dir: Path) -> list[Passage]:
    out = []
    for e in _read(content_dir, "education")["education"]:
        period = f"{e['start']} to {e['end'] or 'present'}"
        out.append(
            Passage(
                id=f"education:{e['id']}",
                title=f"Education: {_en(e['program'])}",
                url="/about#education",
                text=(
                    f"{_en(e['program'])} at {_en(e['institution'])} ({period}). "
                    f"{_join(e['highlights'])}"
                ),
                text_ar=(
                    f"{_ar(e['program']) or _en(e['program'])} في "
                    f"{_ar(e['institution']) or _en(e['institution'])}. {_join(e['highlights'], 'ar')}"
                ),
                keywords=("education", "training", "degree", "certificate", "study", e["kind"]),
            )
        )
    return out


def _skills(content_dir: Path) -> list[Passage]:
    out = []
    for c in _read(content_dir, "skills")["categories"]:
        lines = []
        for s in c["skills"]:
            level = f" [{s['level']}]" if s.get("level") else ""
            lines.append(f"{s['name']}{level}: {_en(s['usage'])}")
        out.append(
            Passage(
                id=f"skills:{c['id']}",
                title=f"Skills: {_en(c['title'])}",
                url="/stack",
                text=f"{_en(c['title'])}. {_en(c['summary'])} " + " ".join(lines),
                keywords=("skills", "stack", "technologies", *(s["name"] for s in c["skills"])),
            )
        )
    return out


def _projects(content_dir: Path) -> list[Passage]:
    out = []
    for p in ProjectsFile.model_validate(_read(content_dir, "projects")).projects:
        status = {"in_progress": "In progress.", "completed": "Completed."}.get(p.status or "", "")
        links = []
        if p.links.repo:
            links.append(f"Repository: {p.links.repo.url}")
        if p.links.live:
            links.append(f"Live demo: {p.links.live}")
        else:
            links.append("No live demo is published.")
        out.append(
            Passage(
                id=f"project:{p.slug}",
                title=f"Project: {p.title.en}",
                url=f"/projects/{p.slug}",
                text=(
                    f"{p.title.en}: {p.tagline.en}. Type: {p.kind} project. {status} "
                    f"Role: {p.role.en}. {p.summary.en} "
                    f"Contributions: {' '.join(c.en for c in p.contributions)} "
                    f"{p.teamContext.en if p.teamContext else ''} "
                    f"Stack: {', '.join(p.stack)}. {' '.join(links)}"
                ).replace("  ", " "),
                text_ar=f"{p.title.ar or p.title.en}: {p.tagline.ar or p.tagline.en}. "
                f"{p.summary.ar or ''}".strip(),
                keywords=("project", "projects", p.slug, *p.slug.split("-"), *p.stack, *p.domains),
            )
        )
    return out


_FRONT = re.compile(r"^---\n(.*?)\n---\n", re.S)


def _markdown(knowledge_dir: Path) -> list[Passage]:
    """Heading-aware chunks: one passage per `#` section of each curated document."""
    out = []
    for path in sorted(knowledge_dir.glob("*.md")):
        raw = path.read_text(encoding="utf-8")
        meta: dict[str, str] = {}
        if m := _FRONT.match(raw):
            for line in m.group(1).splitlines():
                key, _, value = line.partition(":")
                meta[key.strip()] = value.strip()
            raw = raw[m.end() :]
        for i, section in enumerate(re.split(r"^# ", raw, flags=re.M)):
            if not section.strip():
                continue
            heading, _, body = section.partition("\n")
            out.append(
                Passage(
                    id=f"doc:{path.stem}:{i}",
                    title=f"{meta.get('title', path.stem)}: {heading.strip()}",
                    url=meta.get("url", "/"),
                    text=" ".join(body.split()),
                    keywords=tuple(heading.lower().split()),
                )
            )
    return out


def build_passages(content_dir: Path, knowledge_dir: Path) -> list[Passage]:
    return [
        *_profile(content_dir),
        *_experience(content_dir),
        *_education(content_dir),
        *_skills(content_dir),
        *_projects(content_dir),
        *_markdown(knowledge_dir),
    ]
