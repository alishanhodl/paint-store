from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.paint_inventory import PaintInventory
from app.models.brand import Brand
from app.models.bucket_size import BucketSize
from app.schemas.paint_inventory import (
    PaintInventoryCreate,
    PaintInventoryUpdate,
    PaintInventoryDetailResponse,
)


def get_inventory_detail(inventory: PaintInventory) -> PaintInventoryDetailResponse:
    """Convert inventory to detailed response with brand and size info."""
    return PaintInventoryDetailResponse(
        id=inventory.id,
        brand_id=inventory.brand_id,
        brand_name=inventory.brand.name,
        bucket_size_id=inventory.bucket_size_id,
        size_label=inventory.bucket_size.size_label,
        price=inventory.price,
        quantity=inventory.quantity,
        low_stock_threshold=inventory.low_stock_threshold,
        is_low_stock=inventory.quantity <= inventory.low_stock_threshold,
        created_at=inventory.created_at,
        updated_at=inventory.updated_at,
    )


def get_inventory_by_id(db: Session, inventory_id: int) -> Optional[PaintInventory]:
    """Get a paint inventory item by ID."""
    return db.query(PaintInventory).filter(PaintInventory.id == inventory_id).first()


def get_inventory_by_brand_and_size(
    db: Session, brand_id: int, bucket_size_id: int
) -> Optional[PaintInventory]:
    """Get inventory by brand and bucket size combination."""
    return db.query(PaintInventory).filter(
        PaintInventory.brand_id == brand_id,
        PaintInventory.bucket_size_id == bucket_size_id,
    ).first()


def get_inventory(
    db: Session,
    brand_id: Optional[int] = None,
    bucket_size_id: Optional[int] = None,
    low_stock_only: bool = False,
    skip: int = 0,
    limit: int = 100,
) -> List[PaintInventory]:
    """Get paint inventory with optional filters."""
    query = db.query(PaintInventory)

    if brand_id:
        query = query.filter(PaintInventory.brand_id == brand_id)
    if bucket_size_id:
        query = query.filter(PaintInventory.bucket_size_id == bucket_size_id)
    if low_stock_only:
        query = query.filter(PaintInventory.quantity <= PaintInventory.low_stock_threshold)

    return query.offset(skip).limit(limit).all()


def create_inventory(db: Session, inventory_data: PaintInventoryCreate) -> PaintInventory:
    """Create a new paint inventory item."""
    item = PaintInventory(**inventory_data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update_inventory(
    db: Session, inventory: PaintInventory, inventory_data: PaintInventoryUpdate
) -> PaintInventory:
    """Update an existing paint inventory item."""
    update_data = inventory_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(inventory, field, value)
    db.commit()
    db.refresh(inventory)
    return inventory


def update_stock(db: Session, inventory: PaintInventory, quantity_change: int) -> PaintInventory:
    """
    Update stock quantity (add or deduct).
    Positive quantity_change adds stock, negative deducts.
    Raises ValueError if resulting quantity would be negative.
    """
    new_quantity = inventory.quantity + quantity_change
    if new_quantity < 0:
        raise ValueError(
            f"Insufficient stock. Current: {inventory.quantity}, "
            f"Requested deduction: {abs(quantity_change)}"
        )
    inventory.quantity = new_quantity
    db.commit()
    db.refresh(inventory)
    return inventory


def delete_inventory(db: Session, inventory: PaintInventory) -> None:
    """Delete a paint inventory item."""
    db.delete(inventory)
    db.commit()


def validate_brand_exists(db: Session, brand_id: int) -> Optional[Brand]:
    """Check if brand exists."""
    return db.query(Brand).filter(Brand.id == brand_id).first()


def validate_bucket_size_exists(db: Session, bucket_size_id: int) -> Optional[BucketSize]:
    """Check if bucket size exists."""
    return db.query(BucketSize).filter(BucketSize.id == bucket_size_id).first()
