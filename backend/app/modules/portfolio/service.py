from __future__ import annotations

from typing import Literal

from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import NotFoundError
from app.modules.portfolio.models import ContentDocument
from app.modules.portfolio.schemas import EducationFile, ExperienceFile, Profile, SkillsFile

DocumentKey = Literal["profile", "experience", "education", "skills"]

DOCUMENT_SCHEMAS: dict[DocumentKey, type[BaseModel]] = {
    "profile": Profile,
    "experience": ExperienceFile,
    "education": EducationFile,
    "skills": SkillsFile,
}


class PortfolioService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get[M: BaseModel](self, key: DocumentKey, schema: type[M]) -> M:
        doc = await self.session.scalar(select(ContentDocument).where(ContentDocument.key == key))
        if doc is None:
            raise NotFoundError(f"{key} not available")
        return schema.model_validate(doc.data)
