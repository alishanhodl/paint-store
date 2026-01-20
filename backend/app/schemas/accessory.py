from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal


class AccessoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: Decimal
    quantity: int = 0
    low_stock_threshold: int = 10


class AccessoryCreate(AccessoryBase):
    pass


class AccessoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[Decimal] = None
    quantity: Optional[int] = None
    low_stock_threshold: Optional[int] = None


class AccessoryResponse(AccessoryBase):
    id: int
    is_low_stock: bool = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
