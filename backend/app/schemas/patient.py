from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class PatientCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    age: Optional[int] = Field(default=None, ge=0, le=120)
    gender: Optional[str] = None
    contact_number: Optional[str] = None


class PatientResponse(BaseModel):
    id: str
    name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    contact_number: Optional[str] = None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)