from app.schemas.user import (
    UserBase,
    UserCreate,
    UserUpdate,
    UserResponse,
    Token,
    TokenData,
    LoginRequest,
)
from app.schemas.brand import BrandBase, BrandCreate, BrandUpdate, BrandResponse
from app.schemas.bucket_size import BucketSizeBase, BucketSizeCreate, BucketSizeUpdate, BucketSizeResponse
from app.schemas.paint_inventory import (
    PaintInventoryBase,
    PaintInventoryCreate,
    PaintInventoryUpdate,
    PaintInventoryResponse,
    PaintInventoryDetailResponse,
    StockUpdate,
)
from app.schemas.accessory import AccessoryBase, AccessoryCreate, AccessoryUpdate, AccessoryResponse
from app.schemas.bill import BillCreate, BillResponse, BillSummaryResponse, BillItemCreate, BillItemResponse
from app.schemas.dashboard import DashboardSummary
