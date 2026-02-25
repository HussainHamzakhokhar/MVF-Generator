from pydantic import BaseModel
from typing import Optional, Any


class TemplateListResponse(BaseModel):
    id: int
    slug: str
    name_en: str
    name_ur: str
    description_en: Optional[str] = None
    description_ur: Optional[str] = None
    category: str
    stamp_value_pkr: int

    class Config:
        from_attributes = True


class TemplateDetailResponse(TemplateListResponse):
    field_schema: Any

    class Config:
        from_attributes = True
