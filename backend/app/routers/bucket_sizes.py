from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.core.dependencies import get_current_user, is_admin
from app.models.user import User
from app.schemas.bucket_size import BucketSizeCreate, BucketSizeUpdate, BucketSizeResponse
from app.services import bucket_size_service

router = APIRouter(prefix="/bucket-sizes", tags=["Bucket Sizes"])


@router.get("", response_model=List[BucketSizeResponse])
async def get_bucket_sizes(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all bucket sizes. Accessible by all authenticated users."""
    return bucket_size_service.get_bucket_sizes(db, skip=skip, limit=limit)


@router.get("/{size_id}", response_model=BucketSizeResponse)
async def get_bucket_size(
    size_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific bucket size by ID."""
    size = bucket_size_service.get_bucket_size_by_id(db, size_id)
    if not size:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bucket size not found",
        )
    return size


@router.post("", response_model=BucketSizeResponse, status_code=status.HTTP_201_CREATED)
async def create_bucket_size(
    size_data: BucketSizeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Create a new bucket size. Admin only."""
    existing = bucket_size_service.get_bucket_size_by_label(db, size_data.size_label)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bucket size with this label already exists",
        )
    return bucket_size_service.create_bucket_size(db, size_data)


@router.put("/{size_id}", response_model=BucketSizeResponse)
async def update_bucket_size(
    size_id: int,
    size_data: BucketSizeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Update a bucket size. Admin only."""
    size = bucket_size_service.get_bucket_size_by_id(db, size_id)
    if not size:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bucket size not found",
        )

    if size_data.size_label and size_data.size_label != size.size_label:
        existing = bucket_size_service.get_bucket_size_by_label(db, size_data.size_label)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Bucket size with this label already exists",
            )

    return bucket_size_service.update_bucket_size(db, size, size_data)


@router.delete("/{size_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bucket_size(
    size_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """Delete a bucket size. Admin only."""
    size = bucket_size_service.get_bucket_size_by_id(db, size_id)
    if not size:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bucket size not found",
        )
    bucket_size_service.delete_bucket_size(db, size)
    return None
