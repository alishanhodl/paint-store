from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal


class PaintInventoryBase(BaseModel):
    brand_id: int
    bucket_size_id: int
    price: Decimal
    quantity: int = 0
    low_stock_threshold: int = 10


class PaintInventoryCreate(PaintInventoryBase):
    pass


class PaintInventoryUpdate(BaseModel):
    price: Optional[Decimal] = None
    quantity: Optional[int] = None
    low_stock_threshold: Optional[int] = None


class StockUpdate(BaseModel):
    quantity: int  # Positive to add, negative to deduct


class PaintInventoryResponse(PaintInventoryBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PaintInventoryDetailResponse(BaseModel):
    id: int
    brand_id: int
    brand_name: str
    bucket_size_id: int
    size_label: str
    price: Decimal
    quantity: int
    low_stock_threshold: int
    is_low_stock: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
