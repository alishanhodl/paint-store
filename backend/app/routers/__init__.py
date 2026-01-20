from app.routers.auth import router as auth_router
from app.routers.brands import router as brands_router
from app.routers.bucket_sizes import router as bucket_sizes_router
from app.routers.inventory import router as inventory_router
from app.routers.accessories import router as accessories_router
from app.routers.billing import router as billing_router
from app.routers.dashboard import router as dashboard_router

__all__ = [
    "auth_router",
    "brands_router",
    "bucket_sizes_router",
    "inventory_router",
    "accessories_router",
    "billing_router",
    "dashboard_router",
]
