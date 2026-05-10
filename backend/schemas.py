from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── Users ─────────────────────────────────────────────────────────────────────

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


# ── Pharmacy ───────────────────────────────────────────────────────────────────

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


# ── Prescriptions ─────────────────────────────────────────────────────────────

class PrescriptionCreate(BaseModel):
    patient_id: int
    drug_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration_days: Optional[int] = None
    indication: Optional[str] = None
    notes: Optional[str] = None
    quantity: Optional[int] = 0

class PrescriptionOut(BaseModel):
    id: int
    patient_id: int
    pharmacist_id: int
    drug_name: str
    rxcui: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration_days: Optional[int] = None
    indication: Optional[str] = None
    notes: Optional[str] = None
    quantity: Optional[int] = 0
    dispensed_at: datetime
    is_active: bool

    class Config:
        from_attributes = True

# ── Inventory ─────────────────────────────────────────────────────────────────

class InventoryItemBase(BaseModel):
    drug_name: str
    strength: Optional[str] = None
    form: Optional[str] = None
    rxcui: Optional[str] = None
    stock_quantity: int
    low_stock_threshold: int = 50
    purchase_price: Optional[float] = 0.0
    selling_price: Optional[float] = 0.0

class InventoryItemCreate(InventoryItemBase):
    pass

class InventoryItemOut(InventoryItemBase):
    id: int
    pharmacy_id: int
    average_purchase_price: Optional[float] = 0.0
    average_selling_price: Optional[float] = 0.0
    last_restocked_at: datetime

    class Config:
        from_attributes = True


# ── Drug Interactions ─────────────────────────────────────────────────────────

class InteractionResult(BaseModel):
    severity: str           # "high", "moderate", "low", "none"
    drug_a: str
    drug_b: str
    description: str
    recommendation: Optional[str] = None
    source: Optional[str] = None

class SafetyCheckRequest(BaseModel):
    patient_id: int
    new_drug: str           # Drug name being newly dispensed

class SafetyCheckResponse(BaseModel):
    patient_id: int
    new_drug: str
    rxcui: Optional[str] = None          # RxNorm ID of the new drug
    current_medications: List[str]        # Patient's active drugs
    interactions: List[InteractionResult]
    overall_risk: str                     # "high", "moderate", "low", "safe"
    summary: str
