from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime
from decimal import Decimal
from typing import List
from app.models.bill import Bill, BillItem, ItemType
from app.models.paint_inventory import PaintInventory
from app.models.accessory import Accessory
from app.schemas.bill import BillCreate, BillItemCreate


def generate_bill_number(db: Session) -> str:
    """Generate a unique bill number."""
    today = datetime.utcnow()
    date_prefix = today.strftime("%Y%m%d")

    # Get count of bills for today
    today_start = today.replace(hour=0, minute=0, second=0, microsecond=0)
    count = db.query(Bill).filter(Bill.created_at >= today_start).count()

    return f"BILL-{date_prefix}-{count + 1:04d}"


def validate_and_get_items(
    db: Session, items: List[BillItemCreate]
) -> tuple[List[dict], List[str]]:
    """
    Validate bill items and return item details and errors.
    Returns: (item_details_list, errors_list)
    """
    item_details = []
    errors = []

    for idx, item in enumerate(items):
        if item.quantity <= 0:
            errors.append(f"Item {idx + 1}: Quantity must be positive")
            continue

        if item.item_type == ItemType.PAINT:
            inventory = db.query(PaintInventory).filter(
                PaintInventory.id == item.reference_id
            ).first()

            if not inventory:
                errors.append(f"Item {idx + 1}: Paint inventory item not found")
                continue

            if inventory.quantity < item.quantity:
                errors.append(
                    f"Item {idx + 1}: Insufficient stock for {inventory.brand.name} "
                    f"{inventory.bucket_size.size_label}. Available: {inventory.quantity}, "
                    f"Requested: {item.quantity}"
                )
                continue

            item_details.append({
                "item": item,
                "reference": inventory,
                "name": f"{inventory.brand.name} - {inventory.bucket_size.size_label}",
                "unit_price": inventory.price,
            })

        elif item.item_type == ItemType.ACCESSORY:
            accessory = db.query(Accessory).filter(
                Accessory.id == item.reference_id
            ).first()

            if not accessory:
                errors.append(f"Item {idx + 1}: Accessory not found")
                continue

            if accessory.quantity < item.quantity:
                errors.append(
                    f"Item {idx + 1}: Insufficient stock for {accessory.name}. "
                    f"Available: {accessory.quantity}, Requested: {item.quantity}"
                )
                continue

            item_details.append({
                "item": item,
                "reference": accessory,
                "name": accessory.name,
                "unit_price": accessory.price,
            })

    return item_details, errors


def create_bill(db: Session, bill_data: BillCreate, user_id: int) -> Bill:
    """
    Create a bill and deduct stock atomically.
    Raises ValueError if validation fails.
    """
    if not bill_data.items:
        raise ValueError("Bill must have at least one item")

    # Validate all items first
    item_details, errors = validate_and_get_items(db, bill_data.items)

    if errors:
        raise ValueError("\n".join(errors))

    # Calculate totals
    total_amount = Decimal("0")
    bill_items = []

    for detail in item_details:
        item_total = detail["unit_price"] * detail["item"].quantity
        total_amount += item_total

        bill_items.append({
            "item_type": detail["item"].item_type,
            "reference_id": detail["item"].reference_id,
            "item_name": detail["name"],
            "quantity": detail["item"].quantity,
            "unit_price": detail["unit_price"],
            "total_price": item_total,
        })

    final_amount = total_amount - bill_data.discount

    if final_amount < 0:
        raise ValueError("Discount cannot exceed total amount")

    # Create bill
    bill = Bill(
        bill_number=generate_bill_number(db),
        customer_name=bill_data.customer_name,
        customer_phone=bill_data.customer_phone,
        total_amount=total_amount,
        discount=bill_data.discount,
        final_amount=final_amount,
        notes=bill_data.notes,
        created_by=user_id,
    )
    db.add(bill)
    db.flush()  # Get bill.id without committing

    # Create bill items and deduct stock
    for idx, detail in enumerate(item_details):
        bill_item = BillItem(
            bill_id=bill.id,
            **bill_items[idx],
        )
        db.add(bill_item)

        # Deduct stock
        detail["reference"].quantity -= detail["item"].quantity

    db.commit()
    db.refresh(bill)
    return bill
