from sqlalchemy.orm import Session
from sqlalchemy import func
from decimal import Decimal
from typing import List
from app.models.brand import Brand
from app.models.bucket_size import BucketSize
from app.models.paint_inventory import PaintInventory
from app.models.accessory import Accessory
from app.models.bill import Bill
from app.schemas.dashboard import (
    DashboardSummary,
    BrandStockSummary,
    BucketSizeStockSummary,
    LowStockItem,
    RecentBill,
)


def get_total_counts(db: Session) -> dict:
    """Get total counts for brands, paint items, accessories, and bills."""
    return {
        "total_brands": db.query(func.count(Brand.id)).scalar() or 0,
        "total_paint_items": db.query(func.count(PaintInventory.id)).scalar() or 0,
        "total_accessories": db.query(func.count(Accessory.id)).scalar() or 0,
        "total_bills": db.query(func.count(Bill.id)).scalar() or 0,
    }


def get_total_revenue(db: Session) -> Decimal:
    """Get total revenue from all bills."""
    return db.query(func.sum(Bill.final_amount)).scalar() or Decimal("0")


def get_stock_by_brand(db: Session) -> List[BrandStockSummary]:
    """Get stock summary grouped by brand."""
    stock_by_brand = []
    brands = db.query(Brand).all()

    for brand in brands:
        inventory_items = db.query(PaintInventory).filter(
            PaintInventory.brand_id == brand.id
        ).all()
        total_buckets = sum(item.quantity for item in inventory_items)
        total_value = sum(item.price * item.quantity for item in inventory_items)

        stock_by_brand.append(
            BrandStockSummary(
                brand_id=brand.id,
                brand_name=brand.name,
                total_buckets=total_buckets,
                total_value=total_value,
            )
        )

    return stock_by_brand


def get_stock_by_bucket_size(db: Session) -> List[BucketSizeStockSummary]:
    """Get stock summary grouped by bucket size."""
    stock_by_bucket_size = []
    bucket_sizes = db.query(BucketSize).order_by(BucketSize.size_in_grams).all()

    for size in bucket_sizes:
        total_quantity = db.query(func.sum(PaintInventory.quantity)).filter(
            PaintInventory.bucket_size_id == size.id
        ).scalar() or 0

        stock_by_bucket_size.append(
            BucketSizeStockSummary(
                bucket_size_id=size.id,
                size_label=size.size_label,
                total_quantity=total_quantity,
            )
        )

    return stock_by_bucket_size


def get_low_stock_paints(db: Session) -> List[LowStockItem]:
    """Get list of paint items with low stock."""
    low_stock_paints = []
    low_paint_items = db.query(PaintInventory).filter(
        PaintInventory.quantity <= PaintInventory.low_stock_threshold
    ).all()

    for item in low_paint_items:
        low_stock_paints.append(
            LowStockItem(
                id=item.id,
                name=f"{item.brand.name} - {item.bucket_size.size_label}",
                item_type="PAINT",
                current_quantity=item.quantity,
                threshold=item.low_stock_threshold,
            )
        )

    return low_stock_paints


def get_low_stock_accessories(db: Session) -> List[LowStockItem]:
    """Get list of accessories with low stock."""
    low_stock_accessories = []
    low_accessory_items = db.query(Accessory).filter(
        Accessory.quantity <= Accessory.low_stock_threshold
    ).all()

    for item in low_accessory_items:
        low_stock_accessories.append(
            LowStockItem(
                id=item.id,
                name=item.name,
                item_type="ACCESSORY",
                current_quantity=item.quantity,
                threshold=item.low_stock_threshold,
            )
        )

    return low_stock_accessories


def get_recent_bills(db: Session, limit: int = 10) -> List[RecentBill]:
    """Get recent bills."""
    recent_bills_query = db.query(Bill).order_by(Bill.created_at.desc()).limit(limit).all()

    return [
        RecentBill(
            id=bill.id,
            bill_number=bill.bill_number,
            customer_name=bill.customer_name,
            final_amount=bill.final_amount,
            created_at=bill.created_at.isoformat(),
        )
        for bill in recent_bills_query
    ]


def get_dashboard_summary(db: Session) -> DashboardSummary:
    """Get complete dashboard summary."""
    counts = get_total_counts(db)

    return DashboardSummary(
        total_brands=counts["total_brands"],
        total_paint_items=counts["total_paint_items"],
        total_accessories=counts["total_accessories"],
        total_bills=counts["total_bills"],
        total_revenue=get_total_revenue(db),
        stock_by_brand=get_stock_by_brand(db),
        stock_by_bucket_size=get_stock_by_bucket_size(db),
        low_stock_paints=get_low_stock_paints(db),
        low_stock_accessories=get_low_stock_accessories(db),
        recent_bills=get_recent_bills(db),
    )
