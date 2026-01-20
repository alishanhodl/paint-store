from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.bucket_size import BucketSize
from app.schemas.bucket_size import BucketSizeCreate, BucketSizeUpdate


def get_bucket_size_by_id(db: Session, size_id: int) -> Optional[BucketSize]:
    """Get a bucket size by ID."""
    return db.query(BucketSize).filter(BucketSize.id == size_id).first()


def get_bucket_size_by_label(db: Session, size_label: str) -> Optional[BucketSize]:
    """Get a bucket size by label."""
    return db.query(BucketSize).filter(BucketSize.size_label == size_label).first()


def get_bucket_sizes(db: Session, skip: int = 0, limit: int = 100) -> List[BucketSize]:
    """Get all bucket sizes with pagination, ordered by size."""
    return db.query(BucketSize).order_by(BucketSize.size_in_grams).offset(skip).limit(limit).all()


def create_bucket_size(db: Session, size_data: BucketSizeCreate) -> BucketSize:
    """Create a new bucket size."""
    size = BucketSize(**size_data.model_dump())
    db.add(size)
    db.commit()
    db.refresh(size)
    return size


def update_bucket_size(db: Session, size: BucketSize, size_data: BucketSizeUpdate) -> BucketSize:
    """Update an existing bucket size."""
    update_data = size_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(size, field, value)
    db.commit()
    db.refresh(size)
    return size


def delete_bucket_size(db: Session, size: BucketSize) -> None:
    """Delete a bucket size."""
    db.delete(size)
    db.commit()
