from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from app.models.bill import ItemType


class BillItemCreate(BaseModel):
    item_type: ItemType
    reference_id: int  # paint_inventory.id or accessories.id
    quantity: int


class BillItemResponse(BaseModel):
    id: int
    item_type: ItemType
    reference_id: int
    item_name: str
    quantity: int
    unit_price: Decimal
    total_price: Decimal

    class Config:
        from_attributes = True


class BillCreate(BaseModel):
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    discount: Decimal = Decimal("0")
    notes: Optional[str] = None
    items: List[BillItemCreate]


class BillResponse(BaseModel):
    id: int
    bill_number: str
    customer_name: Optional[str]
    customer_phone: Optional[str]
    total_amount: Decimal
    discount: Decimal
    final_amount: Decimal
    notes: Optional[str]
    created_by: int
    created_at: datetime
    items: List[BillItemResponse]

    class Config:
        from_attributes = True


class BillSummaryResponse(BaseModel):
    id: int
    bill_number: str
    customer_name: Optional[str]
    final_amount: Decimal
    items_count: int
    created_at: datetime

    class Config:
        from_attributes = True
