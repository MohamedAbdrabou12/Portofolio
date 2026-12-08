from __future__ import annotations

from fastapi import APIRouter

from app.db.session import SessionDep
from app.modules.portfolio.schemas import EducationFile, ExperienceFile, Profile, SkillsFile
from app.modules.portfolio.service import PortfolioService

router = APIRouter(tags=["portfolio"])


@router.get("/profile", response_model=Profile, summary="Public profile")
async def get_profile(session: SessionDep) -> Profile:
    return await PortfolioService(session).get("profile", Profile)


@router.get("/experience", response_model=ExperienceFile, summary="Professional experience")
async def get_experience(session: SessionDep) -> ExperienceFile:
    return await PortfolioService(session).get("experience", ExperienceFile)


@router.get("/education", response_model=EducationFile, summary="Education and training")
async def get_education(session: SessionDep) -> EducationFile:
    return await PortfolioService(session).get("education", EducationFile)


@router.get("/skills", response_model=SkillsFile, summary="Skills with real usage")
async def get_skills(session: SessionDep) -> SkillsFile:
    return await PortfolioService(session).get("skills", SkillsFile)
