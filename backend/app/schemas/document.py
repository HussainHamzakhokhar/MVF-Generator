from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class DocumentCreate(BaseModel):
    template_slug: str
    language: str = "en"
    form_data: dict


class DocumentUpdate(BaseModel):
    form_data: Optional[dict] = None
    language: Optional[str] = None


class DocumentResponse(BaseModel):
    id: int
    template_id: int
    language: str
    title: str
    status: str
    form_data: dict
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    id: int
    template_id: int
    language: str
    title: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
