from pydantic import BaseModel, EmailStr
from typing import Optional, List

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone_number: str
    user_type: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class PharmacyBase(BaseModel):
    name: str
    license_number: str
    address: str

class PharmacyCreate(PharmacyBase):
    pass

class Pharmacy(BaseModel):
    id: int
    name: str
    license_number: str
    address: str
    owner_id: int

    class Config:
        from_attributes = True

class BusinessRegisterRequest(BaseModel):
    user: UserCreate
    pharmacy: PharmacyCreate
