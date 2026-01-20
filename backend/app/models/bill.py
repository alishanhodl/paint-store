import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from app.db.base import Base


class ItemType(str, enum.Enum):
    PAINT = "PAINT"
    ACCESSORY = "ACCESSORY"


class Bill(Base):
    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)
    bill_number = Column(String(50), unique=True, nullable=False, index=True)
    customer_name = Column(String(100), nullable=True)
    customer_phone = Column(String(20), nullable=True)
    total_amount = Column(Numeric(12, 2), nullable=False, default=0)
    discount = Column(Numeric(10, 2), default=0, nullable=False)
    final_amount = Column(Numeric(12, 2), nullable=False, default=0)
    notes = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    creator = relationship("User")
    items = relationship("BillItem", back_populates="bill", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Bill(id={self.id}, bill_number={self.bill_number}, total={self.final_amount})>"


class BillItem(Base):
    __tablename__ = "bill_items"

    id = Column(Integer, primary_key=True, index=True)
    bill_id = Column(Integer, ForeignKey("bills.id", ondelete="CASCADE"), nullable=False, index=True)
    item_type = Column(Enum(ItemType), nullable=False)
    reference_id = Column(Integer, nullable=False)  # paint_inventory.id or accessories.id
    item_name = Column(String(200), nullable=False)  # Stored for historical record
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    total_price = Column(Numeric(12, 2), nullable=False)

    # Relationships
    bill = relationship("Bill", back_populates="items")

    def __repr__(self):
        return f"<BillItem(id={self.id}, bill_id={self.bill_id}, type={self.item_type}, qty={self.quantity})>"
