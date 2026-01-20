from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.brand import Brand
from app.schemas.brand import BrandCreate, BrandUpdate


def get_brand_by_id(db: Session, brand_id: int) -> Optional[Brand]:
    """Get a brand by ID."""
    return db.query(Brand).filter(Brand.id == brand_id).first()


def get_brand_by_name(db: Session, name: str) -> Optional[Brand]:
    """Get a brand by name."""
    return db.query(Brand).filter(Brand.name == name).first()


def get_brands(db: Session, skip: int = 0, limit: int = 100) -> List[Brand]:
    """Get all brands with pagination."""
    return db.query(Brand).offset(skip).limit(limit).all()


def create_brand(db: Session, brand_data: BrandCreate) -> Brand:
    """Create a new brand."""
    brand = Brand(**brand_data.model_dump())
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return brand


def update_brand(db: Session, brand: Brand, brand_data: BrandUpdate) -> Brand:
    """Update an existing brand."""
    update_data = brand_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(brand, field, value)
    db.commit()
    db.refresh(brand)
    return brand


def delete_brand(db: Session, brand: Brand) -> None:
    """Delete a brand."""
    db.delete(brand)
    db.commit()
