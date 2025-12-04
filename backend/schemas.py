from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserChangePassword(BaseModel):
    userId: int
    oldPassword: str
    newPassword: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Address Schemas
class AddressBase(BaseModel):
    name: str
    phone: str
    address: str
    subdistrict: Optional[str] = None
    district: Optional[str] = None
    province: Optional[str] = None
    zipcode: Optional[str] = None
    label: Optional[str] = None
    isDefault: Optional[bool] = False

class AddressCreate(AddressBase):
    email: EmailStr # Needed to link to user

class AddressUpdate(AddressBase):
    id: int
    email: EmailStr

class AddressResponse(AddressBase):
    id: int
    user_id: int
    is_default: bool # Map from DB column name
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Product Schemas
class ProductVariantBase(BaseModel):
    sku: str
    price: int
    stock: int
    attributes: dict
    image_url: Optional[str] = None

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariantResponse(ProductVariantBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

class ProductImageBase(BaseModel):
    url: str
    is_primary: bool = False

class ProductImageCreate(ProductImageBase):
    pass

class ProductImageResponse(ProductImageBase):
    id: int
    product_id: int

    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    attributes: dict = {}
    status: Optional[str] = "draft"

class ProductCreate(ProductBase):
    seller_id: int
    variants: List[ProductVariantCreate]
    images: List[ProductImageCreate] = []

class ProductResponse(ProductBase):
    id: int
    seller_id: int
    created_at: datetime
    updated_at: datetime
    variants: List[ProductVariantResponse] = []
    images: List[ProductImageResponse] = []

    class Config:
        from_attributes = True

# Order Schemas
class OrderItemBase(BaseModel):
    product_variant_id: int
    quantity: int

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemResponse(OrderItemBase):
    id: int
    price: int # Snapshot price

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    total_amount: int
    status: str = "unpaid"

class OrderCreate(BaseModel):
    buyer_id: int
    seller_id: int
    items: List[OrderItemCreate]

class OrderResponse(OrderBase):
    id: int
    buyer_id: int
    seller_id: int
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True

