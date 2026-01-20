from pydantic import BaseModel
from typing import List
from decimal import Decimal


class BrandStockSummary(BaseModel):
    brand_id: int
    brand_name: str
    total_buckets: int
    total_value: Decimal


class BucketSizeStockSummary(BaseModel):
    bucket_size_id: int
    size_label: str
    total_quantity: int


class LowStockItem(BaseModel):
    id: int
    name: str
    item_type: str  # "PAINT" or "ACCESSORY"
    current_quantity: int
    threshold: int


class RecentBill(BaseModel):
    id: int
    bill_number: str
    customer_name: str | None
    final_amount: Decimal
    created_at: str


class DashboardSummary(BaseModel):
    total_brands: int
    total_paint_items: int
    total_accessories: int
    total_bills: int
    total_revenue: Decimal
    stock_by_brand: List[BrandStockSummary]
    stock_by_bucket_size: List[BucketSizeStockSummary]
    low_stock_paints: List[LowStockItem]
    low_stock_accessories: List[LowStockItem]
    recent_bills: List[RecentBill]
