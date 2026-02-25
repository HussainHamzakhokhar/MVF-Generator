from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.services.document_service import get_document
from app.services.pdf_service import render_document_html, generate_pdf
from app.services.template_service import get_template_by_slug
from app.utils.dependencies import get_current_user

router = APIRouter(tags=["PDF"])


@router.post("/documents/{doc_id}/preview")
async def preview_document(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    doc = await get_document(db, doc_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    from sqlalchemy import select
    from app.models.template import Template
    result = await db.execute(select(Template).where(Template.id == doc.template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Template not found")

    html = render_document_html(template.slug, doc.language, doc.form_data)
    return {"html": html}


@router.post("/documents/{doc_id}/pdf")
async def download_pdf(
    doc_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    doc = await get_document(db, doc_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    from sqlalchemy import select
    from app.models.template import Template
    result = await db.execute(select(Template).where(Template.id == doc.template_id))
    template = result.scalar_one_or_none()
    if not template:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Template not found")

    pdf_bytes = generate_pdf(template.slug, doc.language, doc.form_data)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{template.slug}_{doc.id}.pdf"'
        },
    )
