from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from app.db.base import Base


class BucketSize(Base):
    __tablename__ = "bucket_sizes"

    id = Column(Integer, primary_key=True, index=True)
    size_label = Column(String(50), unique=True, nullable=False, index=True)  # e.g., "200g", "500g", "1kg"
    size_in_grams = Column(Integer, nullable=False)  # For sorting and calculations
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    paint_inventory = relationship("PaintInventory", back_populates="bucket_size", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<BucketSize(id={self.id}, size_label={self.size_label})>"
