from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Text, DateTime, Float
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    phone_number = Column(String)
    user_type = Column(String)  # "pharmacist" or "patient"
    is_active = Column(Boolean, default=True)

    # Relationships
    pharmacy = relationship("Pharmacy", back_populates="owner", uselist=False)
    prescriptions = relationship("Prescription", back_populates="patient", foreign_keys="Prescription.patient_id")


class Pharmacy(Base):
    __tablename__ = "pharmacies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    license_number = Column(String, unique=True, index=True)
    address = Column(Text)
    owner_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="pharmacy")
    prescriptions = relationship("Prescription", back_populates="pharmacy")


class Prescription(Base):
    """A dispense event — a pharmacist dispensed a medication to a patient."""
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    pharmacist_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=True)

    # Drug details (normalized via RxNorm)
    drug_name = Column(String, nullable=False)         # e.g. "Aspirin"
    rxcui = Column(String, nullable=True)              # RxNorm concept ID (looked up at dispense time)
    dosage = Column(String, nullable=True)             # e.g. "100mg"
    frequency = Column(String, nullable=True)          # e.g. "Once daily"
    duration_days = Column(Integer, nullable=True)     # e.g. 30
    indication = Column(String, nullable=True)         # e.g. "Blood thinning"
    notes = Column(Text, nullable=True)
    quantity = Column(Integer, nullable=True, default=0) # Number of tablets dispensed

    # Timestamps
    dispensed_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)          # Whether currently ongoing

    # Relationships
    patient = relationship("User", back_populates="prescriptions", foreign_keys=[patient_id])
    pharmacist = relationship("User", foreign_keys=[pharmacist_id])
    pharmacy = relationship("Pharmacy", back_populates="prescriptions")


class InventoryItem(Base):
    """Tracks stock for a specific drug at a specific pharmacy."""
    __tablename__ = "inventory_items"

    id = Column(Integer, primary_key=True, index=True)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=False)
    drug_name = Column(String, nullable=False, index=True)
    strength = Column(String, nullable=True) # e.g. "500mg"
    form = Column(String, nullable=True)     # e.g. "tablets", "vials"
    rxcui = Column(String, nullable=True)
    stock_quantity = Column(Integer, default=0)
    low_stock_threshold = Column(Integer, default=50)
    purchase_price = Column(Float, nullable=True, default=0.0)
    selling_price = Column(Float, nullable=True, default=0.0)
    average_purchase_price = Column(Float, nullable=True, default=0.0)
    average_selling_price = Column(Float, nullable=True, default=0.0)
    last_restocked_at = Column(DateTime, default=datetime.utcnow)

    pharmacy = relationship("Pharmacy", backref="inventory_items")


class DrugInteraction(Base):
    """
    Curated local drug interaction rules.
    Sourced from well-known clinical interaction data (FDA labeling, clinical guidelines).
    Updated manually or via periodic sync with a drug knowledge source.
    """
    __tablename__ = "drug_interactions"

    id = Column(Integer, primary_key=True, index=True)
    drug_a = Column(String, nullable=False, index=True)   # Normalized lowercase
    drug_b = Column(String, nullable=False, index=True)   # Normalized lowercase
    severity = Column(String, nullable=False)              # "high", "moderate", "low"
    description = Column(Text, nullable=False)             # Clinical explanation
    recommendation = Column(Text, nullable=True)           # Pharmacist action
    source = Column(String, nullable=True)                 # e.g. "FDA Label", "Micromedex"
