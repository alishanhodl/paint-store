from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from app.models.user import UserRole


# Base schema
class UserBase(BaseModel):
    name: str
    email: EmailStr


# Create user schema
class UserCreate(UserBase):
    password: str
    role: Optional[UserRole] = UserRole.USER


# Update user schema
class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[int] = None


# Response schema
class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None
    role: Optional[str] = None


# Login schema
class LoginRequest(BaseModel):
    email: EmailStr
    password: str
