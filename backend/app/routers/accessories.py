from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.core.dependencies import get_current_user, is_admin
from app.models.user import User
from app.schemas.accessory import AccessoryCreate, AccessoryUpdate, AccessoryResponse
from app.services import accessory_service

router = APIRouter(prefix="/accessories", tags=["Accessories"])


@router.get("", response_model=List[AccessoryResponse])
async def get_accessories(
    low_stock_only: bool = False,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all accessories. Accessible by all authenticated users."""
    accessories = accessory_service.get_accessories(
        db, low_stock_only=low_stock_only, skip=skip, limit=limit
    )
    return [accessory_service.get_accessory_response(acc) for acc in accessories]


@router.get("/{accessory_id}", response_model=AccessoryResponse)
async def get_accessory(
    accessory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific accessory by ID."""
    accessory = accessory_service.get_accessory_by_id(db, accessory_id)
    if not accessory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accessory not found",
        )
    return accessory_service.get_accessory_response(accessory)


@router.post("", response_model=AccessoryResponse, status_code=status.HTTP_201_CREATED)
async def create_accessory(
    accessory_data: AccessoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Create a new accessory. Admin only."""
    existing = accessory_service.get_accessory_by_name(db, accessory_data.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Accessory with this name already exists",
        )

    accessory = accessory_service.create_accessory(db, accessory_data)
    return accessory_service.get_accessory_response(accessory)


@router.put("/{accessory_id}", response_model=AccessoryResponse)
async def update_accessory(
    accessory_id: int,
    accessory_data: AccessoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Update an accessory. Admin only."""
    accessory = accessory_service.get_accessory_by_id(db, accessory_id)
    if not accessory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accessory not found",
        )

    if accessory_data.name and accessory_data.name != accessory.name:
        existing = accessory_service.get_accessory_by_name(db, accessory_data.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Accessory with this name already exists",
            )

    accessory = accessory_service.update_accessory(db, accessory, accessory_data)
    return accessory_service.get_accessory_response(accessory)


@router.delete("/{accessory_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_accessory(
    accessory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Delete an accessory. Admin only."""
    accessory = accessory_service.get_accessory_by_id(db, accessory_id)
    if not accessory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accessory not found",
        )
    accessory_service.delete_accessory(db, accessory)
    return None
