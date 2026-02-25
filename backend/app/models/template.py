from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON
from sqlalchemy.sql import func

from app.database import Base


class Template(Base):
    __tablename__ = "templates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    name_en = Column(String(255), nullable=False)
    name_ur = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ur = Column(Text, nullable=True)
    category = Column(String(100), nullable=False)
    field_schema = Column(JSON, nullable=False)
    template_file_en = Column(String(255), nullable=False)
    template_file_ur = Column(String(255), nullable=False)
    stamp_value_pkr = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
