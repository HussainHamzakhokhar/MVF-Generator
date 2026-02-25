from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.template import TemplateListResponse, TemplateDetailResponse
from app.services.template_service import get_all_templates, get_template_by_slug

router = APIRouter(prefix="/templates", tags=["Templates"])


@router.get("/", response_model=List[TemplateListResponse])
async def list_templates(
    category: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    templates = await get_all_templates(db, category=category)
    return templates


@router.get("/{slug}", response_model=TemplateDetailResponse)
async def get_template(slug: str, db: AsyncSession = Depends(get_db)):
    template = await get_template_by_slug(db, slug)
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found",
        )
    return template
