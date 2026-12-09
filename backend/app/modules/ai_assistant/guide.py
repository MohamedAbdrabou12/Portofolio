"""MIRA's portfolio guide: intent-aware answers composed from the structured content.

This is what answers in offline mode (no model call). It reads the same content/*.json the site
renders, so every fact it states is published on the site. It never states rates, availability
beyond the published profile line, or anything not in the content. When it does not know, it says
so. It also proposes follow-up questions and safe actions, in both modes.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path
from typing import Any

from app.modules.ai_assistant.retriever import Hit, normalize
from app.modules.ai_assistant.schemas import Action
from app.modules.ai_assistant.tools import Toolbox
from app.modules.projects.schemas import Project, ProjectsFile

_MONTHS = {
    "en": "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
    "ar": [
        "يناير",
        "فبراير",
        "مارس",
        "أبريل",
        "مايو",
        "يونيو",
        "يوليو",
        "أغسطس",
        "سبتمبر",
        "أكتوبر",
        "نوفمبر",
        "ديسمبر",
    ],
}


def _loc(value: Any, locale: str) -> str:
    """Localized text from a content value (pydantic Localized or a raw dict)."""
    if value is None:
        return ""
    if isinstance(value, dict):
        return str(value.get("ar") or value.get("en") or "") if locale == "ar" else str(value["en"])
    if hasattr(value, "en"):
        return str((value.ar or value.en) if locale == "ar" else value.en)
    return str(value)


def _month(value: str | None, locale: str) -> str:
    if not value:
        return "الآن" if locale == "ar" else "present"
    if len(value) == 4:
        return value
    year, month = value.split("-")
    return f"{_MONTHS[locale][int(month) - 1]} {year}"


def _span(start: str | None, end: str | None, locale: str) -> str:
    return f"{_month(start, locale)} – {_month(end, locale)}"


def _sep(locale: str) -> str:
    return "، " if locale == "ar" else ", "


def _uses_key(tech: str, key: str) -> bool:
    """True when a stack entry is the technology or a variant of it ("Docker Compose" ~ docker)."""
    k = _tech_key(tech)
    return k == key or k.startswith(f"{key} ")


def _first_sentences(text: str, n: int = 2) -> str:
    parts = re.split(r"(?<=[.!?؟])\s+", text.strip())
    return " ".join(parts[:n])


# --- intent detection ----------------------------------------------------------------------------

_HELLO = re.compile(
    r"^\s*(hi|hello|hey|good (morning|afternoon|evening)|salam|مرحبا|اهلا|السلام عليكم)\b[\s!.?]*$",
    re.I,
)
_RATES = re.compile(
    r"\b(rate|rates|hourly|charge|charges|fee|fees|quote|price|pricing|cost|salary|budget|"
    r"available|availability|start date|when can|notice period)\b|"
    r"(سعر|اسعار|تكلفه|راتب|متاح|متى يمكن)",
    re.I,
)
_RECRUITER = re.compile(
    r"\b(recruit\w*|hiring|hire him|candidate|position|vacancy|job|role|full[- ]time|"
    r"interview|good fit|fit for|employ\w*|talent|hr)\b|(توظيف|وظيفه|مرشح|مقابله|شاغر|مناسب لوظيفه)",
    re.I,
)
_CLIENT = re.compile(
    r"\b(i need|we need|need an? (website|site|app|platform|system|dashboard)|i run an?|"
    r"can (he|you|mohamed) (help|build|make|develop)|"
    r"build (me|us|a|an)|my (business|company|startup|shop|store|clinic|school|gym|restaurant)|"
    r"our (business|company|startup)|freelance|client|website for|app for|platform for|"
    r"help (me|us) build|work with (him|mohamed|you)|hire (you|mohamed) for|project for)\b|"
    r"(احتاج|نحتاج|ابني لي|موقع ل|تطبيق ل|منصه ل|مشروعي|شركتي|عمل حر)",
    re.I,
)
_EXPERIENCE = re.compile(
    r"\b(experience|worked|work history|career|employer|orange|it support|support job)\b|"
    r"(خبره|خبرات|عمل سابق|اورنج|الدعم الفني)",
    re.I,
)
_EDUCATION = re.compile(
    r"\b(education|study|studied|degree|university|iti|route|training|certificate|"
    r"certification|course|diploma|bba)\b|(تعليم|دراسه|درس|جامعه|شهاده|تدريب|دبلوم)",
    re.I,
)
_SKILLS = re.compile(
    r"\b(skills?|stack|technolog\w*|tech|tools|languages|what can he do)\b|"
    r"(مهارات|تقنيات|ادوات|لغات البرمجه)",
    re.I,
)
_CONTACT = re.compile(
    r"\b(contact|email|reach|whatsapp|phone|call|linkedin|github|get in touch)\b|"
    r"(تواصل|بريد|واتساب|هاتف|جيت هب)",
    re.I,
)
# Work location and relocation: answered from the public profile, never as a pricing question.
_LOCATION = re.compile(
    r"\b(relocat\w*|move to|willing to move|based in|where is he|where does he live|"
    r"remote(ly)?|on-?site|hybrid|work from|time ?zone)\b|(ينتقل|الانتقال|عن بعد|اين يقيم|مقيم)",
    re.I,
)
_YEARS = re.compile(
    r"\b(how many years|years of experience|how long has he|how experienced|seniority|"
    r"senior|junior|mid[- ]level)\b|(كم سنه|سنوات الخبره|سنوات خبره|كم سنوات)",
    re.I,
)
# Capability topics: (name, question pattern, contribution pattern). Answers quote the projects'
# own contribution lines, so a topic is only claimed where a project shows it.
_TOPICS: tuple[tuple[str, re.Pattern[str], re.Pattern[str]], ...] = (
    (
        "auth",
        re.compile(
            r"\b(auth\w*|security|secure|rbac|jwt|permissions?|login|access control)\b|"
            r"(مصادقه|الامان|امان|صلاحيات|تسجيل الدخول)",
            re.I,
        ),
        re.compile(r"auth|rbac|jwt|permission|password|login|csrf|session|hmac|isolation", re.I),
    ),
    (
        "dashboard",
        re.compile(
            r"\b(dashboards?|admin panel|saas|back[- ]?office|internal tools?)\b|(لوحه تحكم|لوحات)",
            re.I,
        ),
        re.compile(r"dashboard|admin", re.I),
    ),
    (
        "booking",
        re.compile(
            r"\b(booking|bookings|book sessions|reservations?|e-?commerce|online store|cart|"
            r"checkout|payments?)\b|(حجز|حجوزات|متجر|الدفع)",
            re.I,
        ),
        re.compile(r"booking|cart|checkout|purchas|borrow", re.I),
    ),
    (
        "data",
        re.compile(
            r"\b(database|data model\w*|sql|migrations?|schema)\b|(قاعده بيانات|قواعد البيانات)",
            re.I,
        ),
        re.compile(r"model|migration|alembic|sql|schema", re.I),
    ),
)
_CV = re.compile(r"\b(cv|resume|résumé)\b|(السيره الذاتيه|سيرته)", re.I)
_PLATFORM = re.compile(
    r"\b(this (site|website|platform|portfolio)|built this|how was (it|this) built|"
    r"claude|prompt|workflow)\b|(هذا الموقع|هذه المنصه|كيف بني)",
    re.I,
)
_AI = re.compile(
    r"\b(ai|artificial intelligence|llm|rag|mcp|openai|machine learning|agents?)\b|"
    r"(ذكاء اصطناعي|الذكاء الاصطناعي)",
    re.I,
)
_MIRA = re.compile(
    r"\b(mira|who are you|what are you|assistant|chatbot|bot)\b|(مساعد|من انت)", re.I
)
_PROJECTS = re.compile(
    r"\b(projects?|portfolio|case stud\w*|what has he built|his work)\b|(مشاريع|مشروعات|اعمال|اعماله)",
    re.I,
)
_TECH_NAMES = {
    "java": "Java",
    "spring": "Spring",
    "php": "PHP",
    "laravel": "Laravel",
    "vue": "Vue",
    "svelte": "Svelte",
    "next.js": "Next.js",
    "nextjs": "Next.js",
    "nuxt": "Nuxt",
    "kubernetes": "Kubernetes",
    "aws": "AWS",
    "azure": "Azure",
    "gcp": "Google Cloud",
    "golang": "Go",
    "rust": "Rust",
    ".net": ".NET",
    "c#": "C#",
    "asp.net": "ASP.NET",
    "flutter": "Flutter",
    "react native": "React Native",
    "swift": "Swift",
    "kotlin": "Kotlin",
    "ruby": "Ruby",
    "rails": "Rails",
    "mongodb": "MongoDB",
    "graphql": "GraphQL",
    "terraform": "Terraform",
    "wordpress": "WordPress",
    "shopify": "Shopify",
}
# Words too generic to identify a project on their own.
_GENERIC_NAME_WORDS = {
    "academy",
    "online",
    "system",
    "management",
    "learning",
    "journey",
    "book",
    "the",
}
_THIS = re.compile(r"\b(this|it|its|here|that)\b|(هذا|هذه|هنا)", re.I)

# What the visitor wants to know about a project. Arabic patterns are written in the
# normalized form (taa marbuta as heh, hamza-carrying alefs as bare alef) that `normalize` produces. Order matters: first match wins.
_ASPECTS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("similar", re.compile(r"\b(similar|related|like (this|it))\b|(مشابه|مماثل)", re.I)),
    (
        "decisions",
        re.compile(
            r"\b(decisions?|challenges?|trade-?offs?|difficult|hardest|lessons?)\b|(قرار|تحدي|صعوب)",
            re.I,
        ),
    ),
    (
        "architecture",
        re.compile(r"\b(architecture|structured?|layers?|designed)\b|(معماري|بنيه|هيكل)", re.I),
    ),
    (
        "stack",
        re.compile(
            r"\b(stack|tech|technolog(y|ies)|frameworks?|built with|tools)\b|(تقنيات|تقنيه|ادوات)",
            re.I,
        ),
    ),
    (
        "links",
        re.compile(
            r"\b(github|repo(sitory)?|source|code|links?|demo)\b|(رابط|روابط|كود|مستودع)", re.I
        ),
    ),
    (
        "status",
        re.compile(
            r"\b(status|finished|done|complete[d]?|in progress|live)\b|(حاله|مكتمل|قيد)", re.I
        ),
    ),
    ("team", re.compile(r"\b(team|teammates|who else|alone)\b|(فريق|زملاء)", re.I)),
)


# Architecture layer names in content are fixed English keys; the site translates them the same way.
_LAYERS_AR = {
    "API": "واجهة API",
    "Async": "المهام غير المتزامنة",
    "Client": "الواجهة الأمامية",
    "Data": "البيانات",
    "Delivery": "التشغيل والنشر",
    "Domain": "منطق الأعمال",
}


DRAFT_NOTE = {
    "en": "I've drafted an inquiry from your message that you can edit; nothing is sent until "
    "you press Send.",
    "ar": "أعددت لك مسودة استفسار من رسالتك يمكنك تعديلها؛ لا يُرسل شيء قبل أن تضغط إرسال.",
}


def _aspect(text: str) -> str | None:
    return next((name for name, pattern in _ASPECTS if pattern.search(text)), None)


# Common technologies that are NOT in Mohamed's published work. A match means "say so honestly".
_COMMON_TECH = (
    "java",
    "spring",
    "php",
    "laravel",
    "vue",
    "svelte",
    "next.js",
    "nextjs",
    "nuxt",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "golang",
    "rust",
    ".net",
    "c#",
    "asp.net",
    "flutter",
    "react native",
    "swift",
    "kotlin",
    "ruby",
    "rails",
    "mongodb",
    "graphql",
    "terraform",
    "wordpress",
    "shopify",
)
_TECH_ALIASES = {
    "postgres": "postgresql",
    "js": "javascript",
    "ts": "typescript",
    "tailwind": "tailwind css",
    "rtk": "redux",
}


def _tech_key(name: str) -> str:
    key = re.sub(r"\s*\(.*?\)|\s+\d+(\.\d+)*$", "", name.lower()).strip()
    return _TECH_ALIASES.get(key, key)


def _find_terms(text: str, terms: set[str]) -> list[str]:
    found = []
    for term in sorted(terms, key=len, reverse=True):
        if re.search(rf"(?<![\w.#+]){re.escape(term)}(?![\w#+])", text):
            found.append(term)
            text = text.replace(term, " ")
    return found


@dataclass
class Intent:
    name: str
    persona: str | None = None  # recruiter | client | None
    projects: list[str] = field(default_factory=list)
    techs: list[str] = field(default_factory=list)
    missing_tech: list[str] = field(default_factory=list)
    # For project questions: architecture | stack | decisions | links | status | team | similar.
    aspect: str | None = None
    # True when the question points back at something ("its stack", "similar ones").
    refers_back: bool = False
    # Capability topic (auth, dashboard, booking, data) when the question asks about one.
    topic: str | None = None


# --- the guide -----------------------------------------------------------------------------------


@dataclass
class GuideReply:
    reply: str
    actions: list[Action] = field(default_factory=list)
    # (title, url) pairs when the answer is about specific pages; None = use retrieval sources.
    sources: list[tuple[str, str]] | None = None


class Guide:
    def __init__(self, content_dir: Path) -> None:
        def read(name: str) -> Any:
            return json.loads((content_dir / f"{name}.json").read_text("utf-8"))

        self.profile: dict[str, Any] = read("profile")
        self.experience: list[dict[str, Any]] = read("experience")["experience"]
        self.education: list[dict[str, Any]] = read("education")["education"]
        self.skills: list[dict[str, Any]] = read("skills")["categories"]
        self.projects: list[Project] = ProjectsFile.model_validate(read("projects")).projects
        self.by_slug = {p.slug: p for p in self.projects}

        # Project names (EN short title, slug words, AR title) for mention detection.
        self.project_names: dict[str, str] = {}
        for p in self.projects:
            names = {p.title.en.split(":")[0], p.slug.replace("-", " ")}
            if p.title.ar:
                names.add(p.title.ar.split(":")[0])
            # Distinctive single words too ("Itkan", "إتقان"), so word order does not matter.
            for name in list(names):
                for word in normalize(name).split():
                    word = word[2:] if word.startswith("ال") and len(word) > 4 else word
                    if len(word) >= 4 and word not in _GENERIC_NAME_WORDS:
                        names.add(word)
            for name in names:
                key = normalize(name).strip()
                if len(key) >= 4:
                    self.project_names.setdefault(key, p.slug)
        # Technology vocabulary from projects and skills, keyed by a normalized form.
        self.tech_display: dict[str, str] = {}
        for p in self.projects:
            for tech in p.stack:
                self.tech_display.setdefault(_tech_key(tech), re.sub(r"\s+\d+$", "", tech))
        for cat in self.skills:
            for skill in cat["skills"]:
                self.tech_display.setdefault(_tech_key(skill["name"]), skill["name"])
        self.missing = {t for t in _COMMON_TECH if t not in self.tech_display}

    # ---- analysis ----

    def analyze(self, question: str, page: str | None = None) -> Intent:
        text = normalize(question)
        raw = question.lower()
        persona = (
            "recruiter" if _RECRUITER.search(text) else "client" if _CLIENT.search(text) else None
        )
        projects = [self.project_names[n] for n in _find_terms(text, set(self.project_names))]
        aspect = _aspect(text)
        on_page = (_THIS.search(text) or aspect) and not _PLATFORM.search(text)
        if not projects and page and page.startswith("/projects/") and on_page:
            slug = page.removeprefix("/projects/").strip("/")
            if slug in self.by_slug:
                projects = [slug]
        projects = list(dict.fromkeys(projects))
        techs_raw = _find_terms(raw, set(self.tech_display) | set(_TECH_ALIASES))
        techs = list(dict.fromkeys(_TECH_ALIASES.get(t, t) for t in techs_raw))
        missing = _find_terms(raw, self.missing)

        if _HELLO.match(text):
            return Intent("hello")
        # Location before rates: "available to relocate?" is about where he works, not pricing.
        if _LOCATION.search(text) and not projects:
            return Intent("location", persona)
        if _RATES.search(text):
            return Intent("rates", persona)
        if _YEARS.search(text) and not projects:
            return Intent("years", persona)
        if projects:
            return Intent("project", persona, projects=projects, techs=techs, aspect=aspect)
        topic = next((name for name, pattern, _ in _TOPICS if pattern.search(text)), None)
        if topic and not _PLATFORM.search(text):
            return Intent("topic", persona, topic=topic)
        if missing and not techs:
            return Intent("missing_tech", persona, missing_tech=missing)
        if techs and not _PLATFORM.search(text):
            return Intent("tech", persona, techs=techs)
        if _PROJECTS.search(text) and not _PLATFORM.search(text) and persona != "client":
            return Intent("projects", persona, aspect=aspect)
        if _PLATFORM.search(text):
            return Intent("platform", persona)
        if persona == "recruiter" or _CV.search(text):
            return Intent("profile", "recruiter" if persona == "recruiter" else None)
        if persona == "client":
            return Intent("services", persona)
        for name, pattern in (
            ("experience", _EXPERIENCE),
            ("education", _EDUCATION),
            ("contact", _CONTACT),
            ("skills", _SKILLS),
            ("ai", _AI),
            ("mira", _MIRA),
        ):
            if pattern.search(text):
                return Intent(name, persona)
        return Intent("search", persona, aspect=aspect)

    def follow_up(self, intent: Intent, question: str, previous: str, page: str | None) -> Intent:
        """Carry the previous question's project into a follow-up that only points back at it."""
        if intent.projects or not previous or intent.name in ("platform", "hello", "rates"):
            return intent
        text = normalize(question)
        points_back = (
            intent.name == "search"
            or intent.aspect == "similar"
            or (intent.aspect is not None and _THIS.search(text) is not None)
        )
        if not points_back:
            return intent
        earlier = self.analyze(previous, page)
        if not earlier.projects:
            return intent
        return Intent(
            "project",
            intent.persona or earlier.persona,
            projects=earlier.projects,
            aspect=intent.aspect,
        )

    # ---- suggestions (shown as follow-up chips in both modes) ----

    def suggestions(self, intent: Intent, locale: str) -> list[str]:
        ar = locale == "ar"
        if intent.name == "project" and intent.projects:
            p = self.by_slug[intent.projects[0]]
            name = _loc(p.title, locale).split(":")[0]
            asked = intent.aspect or "overview"
            ladder = (
                [
                    ("overview", f"ما دور محمد في {name}؟"),
                    ("architecture", f"ما البنية المعمارية لمشروع {name}؟"),
                    ("decisions", f"ما التحديات الهندسية في {name}؟"),
                    ("stack", f"ما التقنيات المستخدمة في {name}؟"),
                    ("similar", "ما المشاريع المشابهة؟"),
                    ("contact", "كيف أتواصل مع محمد؟"),
                ]
                if ar
                else [
                    ("overview", f"What was Mohamed's role in {name}?"),
                    ("architecture", f"What was the architecture of {name}?"),
                    ("decisions", f"What engineering challenges came up in {name}?"),
                    ("stack", f"What is {name} built with?"),
                    ("similar", "Show me similar projects"),
                    ("contact", "How can I contact Mohamed?"),
                ]
            )
            if p.architecture is None:
                ladder = [x for x in ladder if x[0] != "architecture"]
            if not p.engineering:
                ladder = [x for x in ladder if x[0] != "decisions"]
            return [q for key, q in ladder if key != asked][:3]
        if intent.persona == "recruiter" or intent.name == "profile":
            return (
                [
                    "ما المشاريع التي تُظهر مهاراته في الواجهات الخلفية؟",
                    "ماذا عمل في Orange؟",
                    "كيف يستخدم الذكاء الاصطناعي؟",
                ]
                if ar
                else [
                    "Which projects show his backend skills?",
                    "What did he do at Orange?",
                    "How does he use AI in his work?",
                ]
            )
        if intent.persona == "client" or intent.name in ("services", "rates"):
            return (
                [
                    "هل بنى أنظمة حجز أو متاجر إلكترونية؟",
                    "ما المشاريع التي نفّذها لعملاء؟",
                    "كيف يعمل مع أدوات الذكاء الاصطناعي؟",
                ]
                if ar
                else [
                    "Has he built booking or e-commerce systems?",
                    "What client projects has he delivered?",
                    "How does he work with AI tools?",
                ]
            )
        extra = {
            "experience": (
                [
                    "Which projects show his backend skills?",
                    "Where did he study?",
                    "How can I contact Mohamed?",
                ],
                [
                    "ما المشاريع التي تُظهر مهاراته في الواجهات الخلفية؟",
                    "أين درس؟",
                    "كيف أتواصل مع محمد؟",
                ],
            ),
            "education": (
                [
                    "What did he build during ITI training?",
                    "What is his work experience?",
                    "What are his main skills?",
                ],
                ["ماذا بنى خلال تدريب ITI؟", "ما خبراته العملية؟", "ما أبرز مهاراته؟"],
            ),
            "projects": (
                [
                    "Tell me about Itkan Academy",
                    "Which projects use FastAPI?",
                    "What client projects has he delivered?",
                ],
                [
                    "حدثني عن أكاديمية إتقان",
                    "ما المشاريع التي تستخدم FastAPI؟",
                    "ما المشاريع التي نفّذها لعملاء؟",
                ],
            ),
            "contact": (
                ["What are Mohamed's main projects?", "Download his CV", "What is his experience?"],
                ["ما أبرز مشاريع محمد؟", "أين سيرته الذاتية؟", "ما خبراته العملية؟"],
            ),
            "years": (
                [
                    "What did he build at Itkan Academy?",
                    "Where did he study?",
                    "Which projects show his backend skills?",
                ],
                [
                    "ماذا بنى في أكاديمية إتقان؟",
                    "أين درس؟",
                    "ما المشاريع التي تُظهر مهاراته في الواجهات الخلفية؟",
                ],
            ),
            "location": (
                ["What is his work experience?", "How can I contact Mohamed?", "Download his CV"],
                ["ما خبراته العملية؟", "كيف أتواصل مع محمد؟", "أين سيرته الذاتية؟"],
            ),
            "topic": (
                [
                    "What was the architecture of Itkan Academy?",
                    "What client projects has he delivered?",
                    "How can I contact Mohamed?",
                ],
                [
                    "ما البنية المعمارية لمشروع أكاديمية إتقان؟",
                    "ما المشاريع التي نفّذها لعملاء؟",
                    "كيف أتواصل مع محمد؟",
                ],
            ),
        }
        if intent.name in extra:
            return extra[intent.name][1 if ar else 0]
        if intent.name == "tech":
            return (
                ["ما دوره في هذه المشاريع؟", "ما مهاراته الأخرى؟"]
                if ar
                else ["What was his role in these projects?", "What other skills does he have?"]
            )
        return (
            ["ما أبرز مشاريع محمد؟", "ما خبراته العملية؟", "كيف بُني هذا الموقع؟"]
            if ar
            else [
                "What are Mohamed's main projects?",
                "What is his work experience?",
                "How was this site built?",
            ]
        )

    @staticmethod
    def private_reply(locale: str) -> str:
        if locale == "ar":
            return (
                "هذه معلومات خاصة، لذا لا أملكها ولن أخمّنها. يمكنني المساعدة في مشاريع محمد "
                "ومهاراته وخبراته وطريقة التواصل معه."
            )
        return (
            "That's private, so I don't have it and won't guess. I can help with Mohamed's "
            "projects, skills, experience and how to contact him."
        )

    # ---- answers (offline mode) ----

    def answer(
        self, intent: Intent, question: str, hits: list[Hit], locale: str, toolbox: Toolbox
    ) -> GuideReply:
        handler = getattr(self, f"_a_{intent.name}", self._a_search)
        result: GuideReply = handler(intent, question, hits, locale, toolbox)
        result.actions = result.actions[:3]
        return result

    def _a_hello(self, _i: Intent, _q: str, _h: list[Hit], locale: str, _t: Toolbox) -> GuideReply:
        if locale == "ar":
            return GuideReply(
                "مرحبًا، أنا MIRA، دليلك في أعمال محمد. أخبرني بما تبحث عنه: وظيفة، أو مشروع تريد بناءه، "
                "أو تقنية معيّنة، وسأوجّهك إلى ما يناسبك."
            )
        return GuideReply(
            "Hi, I'm MIRA, your guide to Mohamed's work. Tell me what brings you here, whether "
            "you're hiring, planning a project or curious about a technology, and I'll point you "
            "to what matters."
        )

    def _a_rates(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        draft = self._draft(q, "collaboration", locale)
        action = t.run("prepare_contact", {"kind": "collaboration", "draft": draft})
        if locale == "ar":
            text = (
                "لا أستطيع تحديد الأسعار أو المواعيد أو التوفر، فهذه يحددها محمد بنفسه. "
                "أعددت لك مسودة استفسار مشروع يمكنك تعديلها قبل إرسالها، وسيرد عليك شخصيًا."
            )
        else:
            text = (
                "I can't quote rates, timelines or availability; Mohamed sets those himself. "
                "I've prepared a project inquiry draft you can edit before sending, and he "
                "replies personally."
            )
        return GuideReply(text, [action])

    def _a_project(self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        kinds = {
            "client": ("client project", "مشروع لعميل"),
            "team": ("team project", "مشروع جماعي"),
            "personal": ("personal project", "مشروع شخصي"),
            "training": ("training project", "مشروع تدريبي"),
        }
        status = {
            "in_progress": ("in progress", "قيد التطوير"),
            "completed": ("completed", "مكتمل"),
        }
        if i.aspect and len(i.projects) == 1:
            focused = self._project_aspect(self.by_slug[i.projects[0]], i.aspect, locale, t)
            if focused is not None:
                return focused
        parts, actions = [], []
        for slug in i.projects[:2]:
            p = self.by_slug[slug]
            kind = kinds[p.kind][1 if ar else 0]
            meta = [kind]
            if p.status:
                meta.append(status[p.status][1 if ar else 0])
            if p.teamSize:
                meta.append(f"فريق من {p.teamSize}" if ar else f"team of {p.teamSize}")
            head = f"{_loc(p.title, locale)} ({'، '.join(meta) if ar else ', '.join(meta)})"
            role = ("دوره: " if ar else "His role: ") + _loc(p.role, locale)
            built = [f"• {_loc(c, locale)}" for c in p.contributions[:3]]
            lines = [
                head,
                _loc(p.tagline, locale),
                role,
                "ما بناه:" if ar else "What he built:",
                *built,
            ]
            if i.techs:
                used = [s for s in p.stack if any(_uses_key(s, k) for k in i.techs)]
                if used:
                    lines.append(("مستخدم فيه: " if ar else "Uses: ") + ", ".join(used))
            parts.append("\n".join(lines))
            actions.append(t.run("open_project", {"slug": slug}))
        return GuideReply(
            "\n\n".join(parts),
            actions,
            sources=[
                (_loc(self.by_slug[s].title, locale), f"/projects/{s}") for s in i.projects[:2]
            ],
        )

    def _project_aspect(
        self, p: Project, aspect: str, locale: str, t: Toolbox
    ) -> GuideReply | None:
        """Answer one aspect of a project from its case study, or None to fall back to the summary."""
        ar = locale == "ar"
        name = _loc(p.title, locale).split(":")[0]
        here = [(_loc(p.title, locale), f"/projects/{p.slug}")]
        open_it = t.run("open_project", {"slug": p.slug})
        lines: list[str] = []
        if aspect == "architecture":
            if not p.architecture:
                lines.append(
                    f"لم تُنشر بنية معمارية مفصّلة لمشروع {name}."
                    if ar
                    else f"No detailed architecture is published for {name}."
                )
                lines.append(("التقنيات: " if ar else "Stack: ") + ", ".join(p.stack))
            else:
                lines.append(f"بنية {name}:" if ar else f"How {name} is put together:")
                lines.append(_loc(p.architecture.summary, locale))
                lines += [
                    f"• {_LAYERS_AR.get(layer.name, layer.name) if ar else layer.name}: "
                    f"{', '.join(layer.items)}"
                    for layer in p.architecture.layers
                ]
        elif aspect == "stack":
            lines.append(f"التقنيات المستخدمة في {name}:" if ar else f"{name} is built with:")
            lines.append(", ".join(p.stack))
            lines.append(("دوره: " if ar else "His role: ") + _loc(p.role, locale))
        elif aspect == "decisions":
            if not p.engineering:
                lines.append(
                    f"لا توجد قرارات هندسية منشورة لمشروع {name} حتى الآن."
                    if ar
                    else f"No engineering decisions are published for {name} yet."
                )
            else:
                lines.append(
                    f"قرارات وتحديات هندسية في {name}:"
                    if ar
                    else f"Engineering decisions and challenges in {name}:"
                )
                lines += [
                    f"• {_loc(e.title, locale)}: {_first_sentences(_loc(e.body, locale), 2)}"
                    for e in p.engineering[:3]
                ]
        elif aspect == "links":
            repos = [r for r in (p.links.repo, p.links.frontendRepo) if r]
            if not repos and not p.links.live:
                lines.append(
                    f"كود {name} غير منشور للعامة، وصفحة دراسة الحالة تشرح ما يمكن مشاركته."
                    if ar
                    else f"The code for {name} isn't public; the case study covers what can be shared."
                )
            else:
                lines.append(f"روابط {name}:" if ar else f"Links for {name}:")
                lines += [f"• {_loc(r.label, locale)}: {r.url}" for r in repos]
                if p.links.live:
                    lines.append(f"• {'نسخة حية' if ar else 'Live'}: {p.links.live}")
        elif aspect == "status":
            state = {
                "in_progress": ("in progress", "قيد التطوير"),
                "completed": ("completed", "مكتمل"),
            }
            if p.status:
                label = state[p.status][1 if ar else 0]
                lines.append(f"حالة {name}: {label}." if ar else f"{name} is {label}.")
            else:
                lines.append(
                    f"لم تُنشر حالة {name}." if ar else f"No status is published for {name}."
                )
            if p.period:
                lines.append(
                    ("الفترة: " if ar else "Period: ") + _span(p.period.start, p.period.end, locale)
                )
            lines += [f"• {_loc(g, locale)}" for g in p.gaps]
        elif aspect == "team":
            if p.teamSize:
                lines.append(
                    f"{name} مشروع جماعي من {p.teamSize} أشخاص."
                    if ar
                    else f"{name} was built by a team of {p.teamSize}."
                )
            else:
                lines.append(
                    f"لم يُنشر حجم فريق {name}." if ar else f"No team size is published for {name}."
                )
            lines.append(("دوره: " if ar else "His role: ") + _loc(p.role, locale))
            if p.teamContext:
                lines.append(_loc(p.teamContext, locale))
        elif aspect == "similar":
            mine = {_tech_key(s) for s in p.stack}
            scored = sorted(
                (
                    (
                        len(mine & {_tech_key(s) for s in o.stack})
                        + len(set(p.domains) & set(o.domains)),
                        o,
                    )
                    for o in self.projects
                    if o.slug != p.slug
                ),
                key=lambda pair: (-pair[0], pair[1].order),
            )
            similar = [o for score, o in scored if score > 0][:3]
            if not similar:
                return None
            lines.append(f"مشاريع قريبة من {name}:" if ar else f"Projects close to {name}:")
            for o in similar:
                shared = [s for s in o.stack if _tech_key(s) in mine][:4]
                why = (" (" + ", ".join(shared) + ")") if shared else ""
                lines.append(f"• {_loc(o.title, locale)}: {_loc(o.tagline, locale)}{why}")
            return GuideReply(
                "\n".join(lines),
                [t.run("open_project", {"slug": o.slug}) for o in similar],
                sources=[(_loc(o.title, locale), f"/projects/{o.slug}") for o in similar],
            )
        else:
            return None
        return GuideReply("\n".join(lines), [open_it], sources=here)

    def _a_projects(self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        kinds = {
            "client": ("client", "لعميل"),
            "team": ("team", "جماعي"),
            "personal": ("personal", "شخصي"),
            "training": ("training", "تدريبي"),
        }
        main = [p for p in self.projects if p.category == "main"]
        lines = [
            (
                f"أبرز {len(main)} مشاريع (من أصل {len(self.projects)}):"
                if ar
                else f"His {len(main)} main projects (of {len(self.projects)}):"
            ),
            *[
                f"• {_loc(p.title, locale).split(':')[0]} ({kinds[p.kind][1 if ar else 0]}"
                + ("، قيد التطوير" if ar and p.status == "in_progress" else "")
                + (", in progress" if not ar and p.status == "in_progress" else "")
                + f"): {_loc(p.tagline, locale)}"
                for p in main
            ],
        ]
        studies = [p for p in main if p.caseStudy][:2]
        actions = [
            t.run("navigate", {"route": "/projects"}),
            *[t.run("open_project", {"slug": p.slug}) for p in studies],
        ]
        return GuideReply("\n".join(lines), actions, sources=[])

    def _a_tech(self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        lines, actions = [], []
        tech_sources: list[Project] = []
        for key in i.techs[:2]:
            display = self.tech_display.get(key, key)
            used = [p for p in self.projects if any(_uses_key(s, key) for s in p.stack)]
            usage = next(
                (
                    _loc(s.get("usage"), locale)
                    for c in self.skills
                    for s in c["skills"]
                    if _tech_key(s["name"]) == key
                ),
                "",
            )
            if not used and not usage:
                continue
            if used:
                head = (
                    f"استخدم محمد {display} في {len(used)} من مشاريعه المنشورة:"
                    if ar
                    else f"Mohamed has used {display} in {len(used)} published project"
                    f"{'s' if len(used) != 1 else ''}:"
                )
                items = [
                    f"• {_loc(p.title, locale).split(':')[0]}: {_loc(p.role, locale)}"
                    for p in used[:4]
                ]
                if usage:
                    items.append(("في صفحة التقنيات: " if ar else "On the Stack page: ") + usage)
                lines.append("\n".join([head, *items]))
                tech_sources.extend(used[:3])
                for p in sorted(used, key=lambda p: (not p.caseStudy, p.order))[:2]:
                    actions.append(t.run("open_project", {"slug": p.slug}))
            elif usage:
                lines.append(f"{display}: {usage}")
        if not lines:
            return self._a_search(i, "", [], locale, t)
        unique = list({p.slug: p for p in tech_sources}.values())
        return GuideReply(
            "\n\n".join(lines),
            actions,
            sources=[(_loc(p.title, locale), f"/projects/{p.slug}") for p in unique[:3]],
        )

    def _a_missing_tech(
        self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox
    ) -> GuideReply:
        names = list(dict.fromkeys(_TECH_NAMES.get(m, m) for m in i.missing_tech))
        tech = (" و".join(names) if locale == "ar" else " or ".join(names)) or "that"
        if locale == "ar":
            text = (
                f"لا أجد {tech} في مشاريع محمد أو مهاراته المنشورة، ولن أفترض أنه استخدمه. "
                "عمله الموثّق يعتمد على Python ‏(FastAPI وDjango) وReact وAngular وTypeScript وPostgreSQL. "
                "إن كان مشروعك يتطلب هذه التقنية، اسأله مباشرة."
            )
        else:
            text = (
                f"I don't see {tech} in Mohamed's published projects or skills, so I won't assume "
                f"he has used {'them' if len(names) > 1 else 'it'}. His documented work is Python (FastAPI, Django), React, Angular, "
                "TypeScript and PostgreSQL. If your project needs it, ask him directly."
            )
        draft = self._draft(q, "contact", locale)
        return GuideReply(
            text, [t.run("prepare_contact", {"kind": "contact", "draft": draft})], sources=[]
        )

    def _a_profile(self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        exp = [
            f"• {_loc(e['title'], locale)}{_sep(locale)}{_loc(e['org'], locale)} ({_span(e['start'], e['end'], locale)})"
            for e in self.experience
        ]
        edu = [
            f"• {_loc(e['program'], locale)}{_sep(locale)}{_loc(e['institution'], locale)} ({_span(e['start'], e['end'], locale)})"
            for e in self.education
        ]
        core = ", ".join(
            s["name"]
            for c in self.skills
            if c["id"] in ("backend", "frontend")
            for s in c["skills"][:3]
        )
        intro = (
            "لا أستطيع الحكم على مدى ملاءمته لوظيفة بعينها، لكن هذه الحقائق المنشورة تساعدك على التقييم:"
            if ar and i.persona == "recruiter"
            else "I can't judge fit for a specific role, but here are the published facts to "
            "decide from:"
            if i.persona == "recruiter"
            else "ملخص سريع:"
            if ar
            else "A quick summary:"
        )
        lines = [
            intro,
            f"{_loc(self.profile['title'], locale)} · {_loc(self.profile['location'], locale)} · "
            f"{_loc(self.profile['availability'], locale)}",
            ("الخبرة:" if ar else "Experience:"),
            *exp,
            ("التعليم والتدريب:" if ar else "Education and training:"),
            *edu,
            (f"التقنيات الأساسية: {core}" if ar else f"Core stack: {core}"),
        ]
        actions = [
            t.run("download_cv", {}),
            t.run("navigate", {"route": "/experience"}),
            t.run(
                "prepare_contact",
                {
                    "kind": "contact",
                    "draft": (
                        "مرحبًا محمد، أتواصل معك بخصوص فرصة وظيفية: "
                        if ar
                        else "Hello Mohamed, I'm reaching out about a role: "
                    ),
                },
            ),
        ]
        return GuideReply("\n".join(lines), actions)

    def _a_services(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        client = [p for p in self.projects if p.kind == "client"]
        work = [
            f"• {_loc(p.title, locale).split(':')[0]}: {_loc(p.tagline, locale)}"
            + (" (قيد التطوير)" if ar and p.status == "in_progress" else "")
            + (" (in progress)" if not ar and p.status == "in_progress" else "")
            for p in client
        ]
        if ar:
            text = "\n".join(
                [
                    "يبني محمد منصات الويب من البداية إلى النهاية: واجهات خلفية بـ FastAPI وDjango مع الصلاحيات "
                    "وقواعد بيانات PostgreSQL، وواجهات React وAngular متجاوبة، مع خلفية في الدعم الفني تساعده في التشغيل.",
                    "أعمال لعملاء:",
                    *work,
                    DRAFT_NOTE["ar"],
                ]
            )
        else:
            text = "\n".join(
                [
                    "Mohamed builds web platforms end to end: FastAPI or Django backends with "
                    "role-based access and PostgreSQL, React or Angular front ends, and the IT "
                    "support background to keep them running.",
                    "Client work:",
                    *work,
                    DRAFT_NOTE["en"],
                ]
            )
        actions = [
            t.run(
                "prepare_contact",
                {"kind": "collaboration", "draft": self._draft(q, "collaboration", locale)},
            ),
            *[t.run("open_project", {"slug": p.slug}) for p in client[:2]],
        ]
        return GuideReply(text, actions)

    def _a_experience(
        self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox
    ) -> GuideReply:
        blocks = []
        for e in self.experience:
            highlights = [f"  – {_loc(h, locale)}" for h in e.get("highlights", [])[:2]]
            blocks.append(
                "\n".join(
                    [
                        f"• {_loc(e['title'], locale)}{_sep(locale)}{_loc(e['org'], locale)} "
                        f"({_span(e['start'], e['end'], locale)})",
                        *highlights,
                    ]
                )
            )
        return GuideReply(
            "\n".join(blocks),
            [t.run("navigate", {"route": "/experience"}), t.run("download_cv", {})],
        )

    def _a_education(
        self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox
    ) -> GuideReply:
        lines = [
            f"• {_loc(e['program'], locale)}{_sep(locale)}{_loc(e['institution'], locale)} "
            f"({_span(e['start'], e['end'], locale)})"
            for e in self.education
        ]
        return GuideReply("\n".join(lines), [t.run("navigate", {"route": "/about"})])

    def _a_skills(self, i: Intent, _q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        lines = [
            f"• {_loc(c['title'], locale)}: {', '.join(s['name'] for s in c['skills'][:5])}"
            for c in self.skills
        ]
        head = (
            "كل مهارة في صفحة التقنيات مرتبطة بالمكان الذي استُخدمت فيه:"
            if locale == "ar"
            else "Each skill on the Stack page links to where it was used:"
        )
        return GuideReply("\n".join([head, *lines]), [t.run("navigate", {"route": "/stack"})])

    def _a_contact(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        c = self.profile["contact"]
        if locale == "ar":
            text = (
                f"أفضل طريقة هي نماذج صفحة التواصل. ويمكن أيضًا مراسلته على {c['email']} "
                f"أو عبر واتساب {c['phoneDisplay']} أو LinkedIn. وهو مقيم في دبي (GMT+4)."
            )
        else:
            text = (
                f"The contact page forms are the best route. You can also email {c['email']}, "
                f"message him on WhatsApp at {c['phoneDisplay']}, or use LinkedIn. He is based "
                "in Dubai (GMT+4)."
            )
        actions = [
            t.run("prepare_contact", {"kind": "contact", "draft": ""}),
            t.run("open_profile", {"target": "linkedin"}),
            t.run("open_profile", {"target": "email"}),
        ]
        if "github" in q.lower() or "جيت هب" in q:
            text = (
                f"كوده العام على GitHub: {c['github']}. وكل دراسة حالة تربط بمستودعاتها."
                if locale == "ar"
                else f"His public code is on GitHub: {c['github']}. Each case study links "
                "its own repositories."
            )
            actions = [
                t.run("open_profile", {"target": "github"}),
                t.run("navigate", {"route": "/projects"}),
            ]
        return GuideReply(text, actions)

    def _a_location(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        where = _loc(self.profile["location"], locale)
        open_to = _loc(self.profile["availability"], locale)
        if locale == "ar":
            text = (
                f"محمد مقيم في {where}، و{open_to}. لم تُنشر تفاصيل عن الانتقال إلى مدينة أخرى "
                "أو عن العمل عن بُعد، لذا لن أفترضها؛ اسأله مباشرة وسيرد عليك شخصيًا."
            )
        else:
            text = (
                f"Mohamed is based in {where} and is {open_to[0].lower() + open_to[1:]}. "
                "Relocation elsewhere and remote arrangements aren't published, so I won't assume "
                "them; ask him directly and he replies personally."
            )
        return GuideReply(
            text,
            [
                t.run("prepare_contact", {"kind": "contact", "draft": ""}),
                t.run("download_cv", {}),
            ],
        )

    def _a_years(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        today = date.today()

        def months(start: str, end: str | None) -> int:
            y1, m1 = (int(x) for x in start.split("-"))
            y2, m2 = (int(x) for x in end.split("-")) if end else (today.year, today.month)
            return max(1, (y2 - y1) * 12 + (m2 - m1) + 1)

        def length(n: int) -> str:
            if ar:
                return f"نحو {n} شهرًا" if n < 24 else f"نحو {n // 12} سنوات"
            return f"about {n} months" if n < 24 else f"about {n // 12} years"

        lines = [
            "أفضّل أن أعطيك التواريخ بدل رقم مُقرَّب:"
            if ar
            else "I'd rather give you the dates than a rounded number:"
        ]
        for e in self.experience:
            span = _span(e["start"], e.get("end"), locale)
            role = f"{_loc(e['title'], locale)}{_sep(locale)}{_loc(e['org'], locale)}"
            lines.append(f"• {role}: {span} ({length(months(e['start'], e.get('end')))})")
        lines.append("التدريب:" if ar else "Training:")
        for ed in self.education:
            if ed["kind"] == "training":
                lines.append(
                    f"• {_loc(ed['program'], locale)}{_sep(locale)}{_loc(ed['institution'], locale)}: "
                    f"{_span(ed['start'], ed.get('end'), locale)}"
                )
        return GuideReply(
            "\n".join(lines),
            [t.run("navigate", {"route": "/experience"}), t.run("download_cv", {})],
        )

    def _a_topic(self, i: Intent, q: str, _h: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        ar = locale == "ar"
        pattern = next(c for name, _, c in _TOPICS if name == i.topic)
        found: list[tuple[Project, list[str]]] = []
        for p in sorted(self.projects, key=lambda x: x.order):
            lines = [_loc(c, locale) for c in p.contributions if pattern.search(c.en)]
            if lines:
                found.append((p, lines[:2]))
        if not found:
            return self._a_search(i, q, _h, locale, t)
        found = found[:3]
        out = [
            "هذا ما يُظهره عمله المنشور في هذا المجال:"
            if ar
            else "Here is where his published work shows this:"
        ]
        for p, lines in found:
            out.append(f"{_loc(p.title, locale)}:")
            out += [f"• {line}" for line in lines]
        actions = [t.run("open_project", {"slug": p.slug}) for p, _ in found]
        if i.persona == "client":
            draft = self._draft(q, "collaboration", locale)
            actions = [
                t.run("prepare_contact", {"kind": "collaboration", "draft": draft}),
                *actions,
            ]
            out.append(DRAFT_NOTE["ar" if ar else "en"])
        return GuideReply(
            "\n".join(out),
            actions,
            sources=[(_loc(p.title, locale), f"/projects/{p.slug}") for p, _ in found],
        )

    def _a_platform(
        self, i: Intent, q: str, hits: list[Hit], locale: str, t: Toolbox
    ) -> GuideReply:
        return self._from_passages(
            hits,
            locale,
            t,
            prefer=("doc:this-platform", "doc:working"),
            fallback_route="/ai-workflow",
        )

    def _a_ai(self, i: Intent, q: str, hits: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        return self._from_passages(
            hits, locale, t, prefer=("skills:ai", "doc:this-platform"), fallback_route="/about"
        )

    def _a_mira(self, i: Intent, q: str, hits: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        return self._from_passages(hits, locale, t, prefer=("doc:mira",), fallback_route="/privacy")

    def _a_search(self, i: Intent, q: str, hits: list[Hit], locale: str, t: Toolbox) -> GuideReply:
        if not hits:
            text = (
                "لم أجد ذلك في المعلومات المنشورة عن محمد، ولن أخمّن. يمكنك سؤاله مباشرة عبر صفحة التواصل."
                if locale == "ar"
                else "I couldn't find that in the published information about Mohamed, and I "
                "won't guess. You can ask him directly through the contact page."
            )
            return GuideReply(text, [t.run("prepare_contact", {"kind": "contact", "draft": ""})])
        return self._from_passages(hits, locale, t, prefer=(), fallback_route=None)

    def _from_passages(
        self,
        hits: list[Hit],
        locale: str,
        t: Toolbox,
        prefer: tuple[str, ...],
        fallback_route: str | None,
    ) -> GuideReply:
        ranked = sorted(
            hits, key=lambda h: (not any(h.passage.id.startswith(p) for p in prefer), -h.score)
        )
        if not ranked:
            route = fallback_route or "/"
            return GuideReply(
                "التفاصيل في هذه الصفحة:" if locale == "ar" else "The details are on this page:",
                [t.run("navigate", {"route": route})],
            )
        top = ranked[0].passage
        text = _first_sentences(top.body(locale), 3)
        actions = []
        if top.id.startswith("project:"):
            actions.append(t.run("open_project", {"slug": top.id.split(":", 1)[1]}))
        else:
            route = top.url.split("#")[0] or "/"
            if route in t.routes:
                actions.append(t.run("navigate", {"route": route}))
        return GuideReply(text, actions)

    @staticmethod
    def _draft(question: str, kind: str, locale: str) -> str:
        """An editable draft built from the visitor's own words; never sent automatically."""
        words = " ".join(question.split())[:600]
        if locale == "ar":
            intro = "مرحبًا محمد،\n\n" + (
                "أبحث عن مساعدة في المشروع التالي: " if kind == "collaboration" else ""
            )
            outro = "\n\n[أضف الجدول الزمني والميزانية إن وُجدا]" if kind == "collaboration" else ""
        else:
            intro = "Hi Mohamed,\n\n" + (
                "I'm looking for help with the following: " if kind == "collaboration" else ""
            )
            outro = (
                "\n\n[Add your timeline and budget if you have them]"
                if kind == "collaboration"
                else ""
            )
        return f"{intro}{words}{outro}"
