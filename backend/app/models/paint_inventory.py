from datetime import datetime
from sqlalchemy import Column, Integer, Numeric, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.db.base import Base


class PaintInventory(Base):
    __tablename__ = "paint_inventory"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brands.id", ondelete="CASCADE"), nullable=False, index=True)
    bucket_size_id = Column(Integer, ForeignKey("bucket_sizes.id", ondelete="CASCADE"), nullable=False, index=True)
    price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, default=0, nullable=False)
    low_stock_threshold = Column(Integer, default=10, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    brand = relationship("Brand", back_populates="paint_inventory")
    bucket_size = relationship("BucketSize", back_populates="paint_inventory")

    # Ensure unique combination of brand and bucket size
    __table_args__ = (
        UniqueConstraint("brand_id", "bucket_size_id", name="uq_brand_bucket_size"),
    )

    def __repr__(self):
        return f"<PaintInventory(id={self.id}, brand_id={self.brand_id}, bucket_size_id={self.bucket_size_id}, qty={self.quantity})>"
