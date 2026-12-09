"""Allowlisted MIRA tools. Each one only validates input and returns a proposed Action (ADR-008)."""

from __future__ import annotations

from typing import Any

from app.modules.ai_assistant.schemas import Action

ROUTES = {
    "/": "Home",
    "/projects": "Projects",
    "/engineering": "Engineering",
    "/ai-workflow": "AI Workflow",
    "/experience": "Experience",
    "/about": "About",
    "/stack": "Stack",
    "/contact": "Contact",
    "/privacy": "Privacy",
}
FORM_KINDS = ("contact", "collaboration", "feedback")


class ToolError(ValueError):
    """Invalid tool input: reported back to the model, never executed."""


class Toolbox:
    def __init__(self, profile: dict[str, Any], project_titles: dict[str, str]) -> None:
        c = profile["contact"]
        self.profiles = {
            "github": c["github"],
            "linkedin": c["linkedin"],
            "email": f"mailto:{c['email']}",
            "whatsapp": c["whatsapp"],
        }
        self.cv = profile["cv"]
        self.routes = ROUTES
        self.projects = project_titles

    def definitions(self) -> list[dict[str, Any]]:
        """Anthropic tool schemas (strict: inputs must match exactly)."""

        def tool(
            name: str, description: str, props: dict[str, Any], required: list[str]
        ) -> dict[str, Any]:
            return {
                "name": name,
                "description": description,
                "strict": True,
                "input_schema": {
                    "type": "object",
                    "properties": props,
                    "required": required,
                    "additionalProperties": False,
                },
            }

        return [
            tool(
                "navigate",
                "Propose a button that takes the visitor to a page of this site.",
                {"route": {"type": "string", "enum": list(ROUTES)}},
                ["route"],
            ),
            tool(
                "open_project",
                "Propose a button that opens one project's case study.",
                {"slug": {"type": "string", "enum": list(self.projects)}},
                ["slug"],
            ),
            tool(
                "open_profile",
                "Propose a button that opens one of Mohamed's public profiles.",
                {"target": {"type": "string", "enum": list(self.profiles)}},
                ["target"],
            ),
            tool("download_cv", "Propose a button that downloads Mohamed's CV (PDF).", {}, []),
            tool(
                "prepare_contact",
                "Propose a button that opens the contact page with a form selected and an "
                "optional short draft message that the visitor reviews and sends themselves. "
                "Use collaboration for hiring or project work.",
                {
                    "kind": {"type": "string", "enum": list(FORM_KINDS)},
                    "draft": {"type": "string"},
                },
                ["kind", "draft"],
            ),
        ]

    def run(self, name: str, args: dict[str, Any]) -> Action:
        if name == "navigate":
            route = args.get("route")
            if route not in ROUTES:
                raise ToolError(f"unknown route: {route!r}")
            return Action(type="navigate", label=ROUTES[route], href=route)
        if name == "open_project":
            slug = args.get("slug")
            if slug not in self.projects:
                raise ToolError(f"unknown project: {slug!r}")
            return Action(type="navigate", label=self.projects[slug], href=f"/projects/{slug}")
        if name == "open_profile":
            target = args.get("target")
            if target not in self.profiles:
                raise ToolError(f"unknown profile: {target!r}")
            return Action(type="open_url", label=target.capitalize(), href=self.profiles[target])
        if name == "download_cv":
            return Action(type="download_cv", label="CV (PDF)", href=self.cv)
        if name == "prepare_contact":
            kind = args.get("kind")
            if kind not in FORM_KINDS:
                raise ToolError(f"unknown form: {kind!r}")
            draft = str(args.get("draft") or "")[:1000] or None
            href = "/contact" if kind == "contact" else f"/contact?type={kind}"
            return Action(type="open_form", label=kind, href=href, kind=kind, draft=draft)
        raise ToolError(f"unknown tool: {name!r}")
