"""Seed the database from version-controlled content (ADR-006).

Default mode inserts what is missing and leaves existing rows untouched, so edits made
through the admin API survive restarts. ``--sync`` overwrites rows from content/.

    python -m app.db.seed [--sync]
"""

from __future__ import annotations

import asyncio
import json
import logging
import sys
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.modules.portfolio.models import ContentDocument
from app.modules.portfolio.service import DOCUMENT_SCHEMAS
from app.modules.projects.models import ProjectRecord
from app.modules.projects.schemas import ProjectsFile
from app.modules.projects.service import apply_to_record

logger = logging.getLogger("app.seed")


def _read(content_dir: Path, name: str) -> Any:
    return json.loads((content_dir / f"{name}.json").read_text(encoding="utf-8"))


def load_content(content_dir: Path) -> tuple[dict[str, dict[str, Any]], ProjectsFile]:
    """Validate every content file. Raises on invalid content (fail fast at startup/CI)."""
    documents: dict[str, dict[str, Any]] = {}
    for key, schema in DOCUMENT_SCHEMAS.items():
        documents[key] = schema.model_validate(_read(content_dir, key)).model_dump(mode="json")
    projects = ProjectsFile.model_validate(_read(content_dir, "projects"))
    return documents, projects


async def seed(session: AsyncSession, content_dir: Path, *, sync: bool = False) -> dict[str, int]:
    documents, projects = load_content(content_dir)
    stats = {"inserted": 0, "updated": 0, "unchanged": 0}

    for key, data in documents.items():
        doc = await session.scalar(select(ContentDocument).where(ContentDocument.key == key))
        if doc is None:
            session.add(ContentDocument(key=key, data=data))
            stats["inserted"] += 1
        elif sync and doc.data != data:
            doc.data = data
            stats["updated"] += 1
        else:
            stats["unchanged"] += 1

    for project in projects.projects:
        record = await session.scalar(
            select(ProjectRecord).where(ProjectRecord.slug == project.slug)
        )
        if record is None:
            session.add(apply_to_record(ProjectRecord(), project))
            stats["inserted"] += 1
        elif sync:
            apply_to_record(record, project)
            stats["updated"] += 1
        else:
            stats["unchanged"] += 1

    await session.commit()
    logger.info("content_seeded", extra=stats)
    return stats


async def _main(settings: Settings, sync: bool) -> None:
    from app.db.session import Database

    db = Database(settings)
    async with db.sessionmaker() as session:
        print(await seed(session, settings.content_dir, sync=sync))
    await db.dispose()


if __name__ == "__main__":
    asyncio.run(_main(get_settings(), sync="--sync" in sys.argv))
