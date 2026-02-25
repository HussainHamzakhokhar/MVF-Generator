import json
from pathlib import Path
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.template import Template

DEFINITIONS_DIR = Path(__file__).parent.parent / "template_definitions"


async def seed_templates(db: AsyncSession):
    """Read JSON template definitions and upsert into database."""
    for json_file in DEFINITIONS_DIR.glob("*.json"):
        data = json.loads(json_file.read_text(encoding="utf-8"))
        result = await db.execute(
            select(Template).where(Template.slug == data["slug"])
        )
        existing = result.scalar_one_or_none()
        if not existing:
            template = Template(
                slug=data["slug"],
                name_en=data["name_en"],
                name_ur=data["name_ur"],
                description_en=data.get("description_en", ""),
                description_ur=data.get("description_ur", ""),
                category=data["category"],
                field_schema=data["steps"],
                template_file_en=f"{data['slug']}_en.html",
                template_file_ur=f"{data['slug']}_ur.html",
                stamp_value_pkr=data.get("stamp_value_pkr", 0),
            )
            db.add(template)
    await db.commit()


async def get_all_templates(db: AsyncSession, category: Optional[str] = None):
    query = select(Template).where(Template.is_active == True)
    if category:
        query = query.where(Template.category == category)
    result = await db.execute(query)
    return result.scalars().all()


async def get_template_by_slug(db: AsyncSession, slug: str) -> Optional[Template]:
    result = await db.execute(select(Template).where(Template.slug == slug))
    return result.scalar_one_or_none()
