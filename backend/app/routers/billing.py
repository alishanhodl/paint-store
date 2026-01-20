from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
from app.db.session import get_db
from app.core.dependencies import get_current_user, is_admin
from app.models.user import User
from app.models.bill import Bill
from app.schemas.bill import BillCreate, BillResponse, BillSummaryResponse, BillItemResponse
from app.services.billing_service import create_bill

router = APIRouter(prefix="/bills", tags=["Billing"])


@router.get("", response_model=List[BillSummaryResponse])
async def get_bills(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all bills with optional date filter. Accessible by all authenticated users."""
    query = db.query(Bill).order_by(Bill.created_at.desc())

    if start_date:
        query = query.filter(Bill.created_at >= start_date)
    if end_date:
        query = query.filter(Bill.created_at <= end_date)

    bills = query.offset(skip).limit(limit).all()

    return [
        BillSummaryResponse(
            id=bill.id,
            bill_number=bill.bill_number,
            customer_name=bill.customer_name,
            final_amount=bill.final_amount,
            items_count=len(bill.items),
            created_at=bill.created_at,
        )
        for bill in bills
    ]


@router.get("/{bill_id}", response_model=BillResponse)
async def get_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific bill with all items."""
    bill = db.query(Bill).filter(Bill.id == bill_id).first()
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bill not found",
        )

    return BillResponse(
        id=bill.id,
        bill_number=bill.bill_number,
        customer_name=bill.customer_name,
        customer_phone=bill.customer_phone,
        total_amount=bill.total_amount,
        discount=bill.discount,
        final_amount=bill.final_amount,
        notes=bill.notes,
        created_by=bill.created_by,
        created_at=bill.created_at,
        items=[
            BillItemResponse(
                id=item.id,
                item_type=item.item_type,
                reference_id=item.reference_id,
                item_name=item.item_name,
                quantity=item.quantity,
                unit_price=item.unit_price,
                total_price=item.total_price,
            )
            for item in bill.items
        ],
    )


@router.post("", response_model=BillResponse, status_code=status.HTTP_201_CREATED)
async def create_new_bill(
    bill_data: BillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(is_admin),
):
    """
    Create a new bill. Admin only.
    Stock is automatically deducted upon bill creation.
    """
    try:
        bill = create_bill(db, bill_data, current_user.id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    return BillResponse(
        id=bill.id,
        bill_number=bill.bill_number,
        customer_name=bill.customer_name,
        customer_phone=bill.customer_phone,
        total_amount=bill.total_amount,
        discount=bill.discount,
        final_amount=bill.final_amount,
        notes=bill.notes,
        created_by=bill.created_by,
        created_at=bill.created_at,
        items=[
            BillItemResponse(
                id=item.id,
                item_type=item.item_type,
                reference_id=item.reference_id,
                item_name=item.item_name,
                quantity=item.quantity,
                unit_price=item.unit_price,
                total_price=item.total_price,
            )
            for item in bill.items
        ],
    )


@router.get("/by-number/{bill_number}", response_model=BillResponse)
async def get_bill_by_number(
    bill_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a bill by its bill number."""
    bill = db.query(Bill).filter(Bill.bill_number == bill_number).first()
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bill not found",
        )

    return BillResponse(
        id=bill.id,
        bill_number=bill.bill_number,
        customer_name=bill.customer_name,
        customer_phone=bill.customer_phone,
        total_amount=bill.total_amount,
        discount=bill.discount,
        final_amount=bill.final_amount,
        notes=bill.notes,
        created_by=bill.created_by,
        created_at=bill.created_at,
        items=[
            BillItemResponse(
                id=item.id,
                item_type=item.item_type,
                reference_id=item.reference_id,
                item_name=item.item_name,
                quantity=item.quantity,
                unit_price=item.unit_price,
                total_price=item.total_price,
            )
            for item in bill.items
        ],
    )
