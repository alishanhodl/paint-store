from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.accessory import Accessory
from app.schemas.accessory import AccessoryCreate, AccessoryUpdate, AccessoryResponse


def get_accessory_response(accessory: Accessory) -> AccessoryResponse:
    """Convert accessory to response with low stock flag."""
    return AccessoryResponse(
        id=accessory.id,
        name=accessory.name,
        description=accessory.description,
        price=accessory.price,
        quantity=accessory.quantity,
        low_stock_threshold=accessory.low_stock_threshold,
        is_low_stock=accessory.quantity <= accessory.low_stock_threshold,
        created_at=accessory.created_at,
        updated_at=accessory.updated_at,
    )


def get_accessory_by_id(db: Session, accessory_id: int) -> Optional[Accessory]:
    """Get an accessory by ID."""
    return db.query(Accessory).filter(Accessory.id == accessory_id).first()


def get_accessory_by_name(db: Session, name: str) -> Optional[Accessory]:
    """Get an accessory by name."""
    return db.query(Accessory).filter(Accessory.name == name).first()


def get_accessories(
    db: Session,
    low_stock_only: bool = False,
    skip: int = 0,
    limit: int = 100,
) -> List[Accessory]:
    """Get all accessories with optional filters."""
    query = db.query(Accessory)

    if low_stock_only:
        query = query.filter(Accessory.quantity <= Accessory.low_stock_threshold)

    return query.offset(skip).limit(limit).all()


def create_accessory(db: Session, accessory_data: AccessoryCreate) -> Accessory:
    """Create a new accessory."""
    accessory = Accessory(**accessory_data.model_dump())
    db.add(accessory)
    db.commit()
    db.refresh(accessory)
    return accessory


def update_accessory(
    db: Session, accessory: Accessory, accessory_data: AccessoryUpdate
) -> Accessory:
    """Update an existing accessory."""
    update_data = accessory_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(accessory, field, value)
    db.commit()
    db.refresh(accessory)
    return accessory


def delete_accessory(db: Session, accessory: Accessory) -> None:
    """Delete an accessory."""
    db.delete(accessory)
    db.commit()
