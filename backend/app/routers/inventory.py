from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.session import get_db
from app.core.dependencies import get_current_user, is_admin
from app.models.user import User
from app.schemas.paint_inventory import (
    PaintInventoryCreate,
    PaintInventoryUpdate,
    PaintInventoryDetailResponse,
    StockUpdate,
)
from app.services import inventory_service

router = APIRouter(prefix="/inventory", tags=["Paint Inventory"])


@router.get("/paint", response_model=List[PaintInventoryDetailResponse])
async def get_paint_inventory(
    brand_id: Optional[int] = None,
    bucket_size_id: Optional[int] = None,
    low_stock_only: bool = False,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get paint inventory with optional filters. Accessible by all authenticated users."""
    inventory_items = inventory_service.get_inventory(
        db,
        brand_id=brand_id,
        bucket_size_id=bucket_size_id,
        low_stock_only=low_stock_only,
        skip=skip,
        limit=limit,
    )
    return [inventory_service.get_inventory_detail(item) for item in inventory_items]


@router.get("/paint/{inventory_id}", response_model=PaintInventoryDetailResponse)
async def get_paint_item(
    inventory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific paint inventory item."""
    item = inventory_service.get_inventory_by_id(db, inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paint inventory item not found",
        )
    return inventory_service.get_inventory_detail(item)


@router.post("/paint", response_model=PaintInventoryDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_paint_inventory(
    inventory_data: PaintInventoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Create a new paint inventory item. Admin only."""
    # Validate brand exists
    brand = inventory_service.validate_brand_exists(db, inventory_data.brand_id)
    if not brand:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Brand not found",
        )

    # Validate bucket size exists
    bucket_size = inventory_service.validate_bucket_size_exists(db, inventory_data.bucket_size_id)
    if not bucket_size:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bucket size not found",
        )

    # Check if combination already exists
    existing = inventory_service.get_inventory_by_brand_and_size(
        db, inventory_data.brand_id, inventory_data.bucket_size_id
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Paint inventory for this brand and bucket size already exists",
        )

    item = inventory_service.create_inventory(db, inventory_data)
    return inventory_service.get_inventory_detail(item)


@router.put("/paint/{inventory_id}", response_model=PaintInventoryDetailResponse)
async def update_paint_inventory(
    inventory_id: int,
    inventory_data: PaintInventoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Update a paint inventory item. Admin only."""
    item = inventory_service.get_inventory_by_id(db, inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paint inventory item not found",
        )

    item = inventory_service.update_inventory(db, item, inventory_data)
    return inventory_service.get_inventory_detail(item)


@router.patch("/paint/{inventory_id}/stock", response_model=PaintInventoryDetailResponse)
async def update_stock(
    inventory_id: int,
    stock_data: StockUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Update stock quantity (add or deduct). Admin only."""
    item = inventory_service.get_inventory_by_id(db, inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paint inventory item not found",
        )

    try:
        item = inventory_service.update_stock(db, item, stock_data.quantity)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return inventory_service.get_inventory_detail(item)


@router.delete("/paint/{inventory_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_paint_inventory(
    inventory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Delete a paint inventory item. Admin only."""
    item = inventory_service.get_inventory_by_id(db, inventory_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paint inventory item not found",
        )
    inventory_service.delete_inventory(db, item)
    return None
