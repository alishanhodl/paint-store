from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class BucketSizeBase(BaseModel):
    size_label: str  # e.g., "200g", "500g", "1kg"
    size_in_grams: int  # For sorting and calculations


class BucketSizeCreate(BucketSizeBase):
    pass


class BucketSizeUpdate(BaseModel):
    size_label: Optional[str] = None
    size_in_grams: Optional[int] = None


class BucketSizeResponse(BucketSizeBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
