"""Assemble the backend as a Vercel Python project in backend/.vercel-build/ (ADR-019).

Vercel bundles one directory, but the backend also needs the repository's content/ (MIRA's guide
and the seed read it). This copies the API code, MIRA's knowledge and the content into one folder,
with a minimal pyproject.toml whose ``tool.vercel.entrypoint`` points at ``app.main:app``.

    python backend/scripts/build_vercel.py          # then: vercel deploy --prod (from that folder)

Secrets are never written here: production values live in the Vercel project's environment.
"""

from __future__ import annotations

import json
import shutil
import tomllib
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
REPO = BACKEND.parent
OUT = BACKEND / ".vercel-build"
IGNORE = shutil.ignore_patterns("__pycache__", "*.pyc", ".pytest_cache", ".mypy_cache")


def build() -> Path:
    OUT.mkdir(exist_ok=True)
    for child in OUT.iterdir():  # keep .vercel/ (the CLI's project link) between builds
        if child.name == ".vercel":
            continue
        shutil.rmtree(child) if child.is_dir() else child.unlink()
    shutil.copytree(BACKEND / "app", OUT / "app", ignore=IGNORE)
    shutil.copytree(BACKEND / "knowledge", OUT / "knowledge", ignore=IGNORE)
    shutil.copytree(REPO / "content", OUT / "content", ignore=IGNORE)

    project = tomllib.loads((BACKEND / "pyproject.toml").read_text(encoding="utf-8"))["project"]
    deps = "\n".join(f'  "{d}",' for d in project["dependencies"])
    (OUT / "pyproject.toml").write_text(
        "[project]\n"
        f'name = "{project["name"]}"\n'
        f'version = "{project["version"]}"\n'
        'requires-python = ">=3.12,<3.13"\n'
        f"dependencies = [\n{deps}\n]\n\n"
        "[tool.vercel]\n"
        'entrypoint = "app.main:app"\n',
        encoding="utf-8",
    )
    (OUT / ".python-version").write_text("3.12\n", encoding="utf-8")
    vercel = {
        "$schema": "https://openapi.vercel.sh/vercel.json",
        "framework": "fastapi",
        # Same region as the Neon database (AWS eu-central-1, Frankfurt).
        "regions": ["fra1"],
    }
    (OUT / "vercel.json").write_text(json.dumps(vercel, indent=2) + "\n", encoding="utf-8")
    return OUT


if __name__ == "__main__":
    print(f"Vercel bundle ready: {build()}")
