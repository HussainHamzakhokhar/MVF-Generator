from typing import Optional, List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.document import Document
from app.models.template import Template


async def create_document(
    db: AsyncSession,
    user_id: int,
    template: Template,
    language: str,
    form_data: dict,
) -> Document:
    # Generate title from form data
    title = _generate_title(template.slug, language, form_data)
    doc = Document(
        user_id=user_id,
        template_id=template.id,
        language=language,
        title=title,
        form_data=form_data,
        status="draft",
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return doc


async def get_user_documents(
    db: AsyncSession, user_id: int, status: Optional[str] = None
) -> List[Document]:
    query = select(Document).where(Document.user_id == user_id)
    if status:
        query = query.where(Document.status == status)
    query = query.order_by(Document.updated_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


async def get_document(
    db: AsyncSession, doc_id: int, user_id: int
) -> Optional[Document]:
    result = await db.execute(
        select(Document).where(
            Document.id == doc_id, Document.user_id == user_id
        )
    )
    return result.scalar_one_or_none()


async def update_document(
    db: AsyncSession, doc: Document, form_data: Optional[dict] = None, language: Optional[str] = None
) -> Document:
    if form_data is not None:
        doc.form_data = form_data
    if language is not None:
        doc.language = language
    await db.commit()
    await db.refresh(doc)
    return doc


async def finalize_document(db: AsyncSession, doc: Document) -> Document:
    doc.status = "finalized"
    await db.commit()
    await db.refresh(doc)
    return doc


async def delete_document(db: AsyncSession, doc: Document):
    await db.delete(doc)
    await db.commit()


def _generate_title(slug: str, language: str, form_data: dict) -> str:
    """Generate a human-readable title from the template slug and form data."""
    type_names = {
        "rental_agreement": {"en": "Rental Agreement", "ur": "کرایہ نامہ"},
        "sale_deed": {"en": "Sale Deed", "ur": "فروخت نامہ"},
        "affidavit": {"en": "Affidavit", "ur": "حلف نامہ"},
        "power_of_attorney": {"en": "Power of Attorney", "ur": "پاور آف اٹارنی"},
        "partnership_deed": {"en": "Partnership Deed", "ur": "شراکت نامہ"},
    }
    doc_type = type_names.get(slug, {}).get(language, slug.replace("_", " ").title())

    # Try to extract primary party names for the title
    name_keys = ["landlord_name", "seller_name", "deponent_name", "principal_name", "firm_name"]
    primary_name = ""
    for key in name_keys:
        if key in form_data:
            primary_name = form_data[key]
            break

    if primary_name:
        return f"{doc_type} - {primary_name}"
    return doc_type
