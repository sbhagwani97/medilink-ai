from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import httpx
from datetime import datetime
import os
import json
from dotenv import load_dotenv

load_dotenv()
TOGETHER_API_KEY = os.getenv("TOGETHER_API_KEY")

import models, schemas, database
from database import engine, get_db
from passlib.context import CryptContext

# Initialize database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MediLink AI API", version="2.0.0")

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RXNORM_BASE = "https://rxnav.nlm.nih.gov/REST"


# ─────────────────────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────────────────────

async def lookup_rxcui(drug_name: str) -> Optional[str]:
    """Query RxNorm API (NIH/NLM) to get a normalized RxCUI for a drug name.
    RxNorm is free, no API key needed, updated monthly by NLM."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.get(
                f"{RXNORM_BASE}/rxcui.json",
                params={"name": drug_name, "search": 1}
            )
            data = r.json()
            rxcui = data.get("idGroup", {}).get("rxnormId", [None])[0]
            return rxcui
    except Exception:
        return None  # Graceful fallback — don't block dispense if RxNorm is unreachable


def check_interactions_local(
    new_drug: str, current_drugs: List[str], db: Session
) -> List[models.DrugInteraction]:
    """Check a new drug against a patient's current drugs using our local DB."""
    new_drug_norm = new_drug.strip().lower()
    interactions_found = []

    for current in current_drugs:
        current_norm = current.strip().lower()
        # Query both orderings (drug_a ↔ drug_b are symmetric)
        interaction = db.query(models.DrugInteraction).filter(
            (
                (models.DrugInteraction.drug_a == new_drug_norm) &
                (models.DrugInteraction.drug_b == current_norm)
            ) | (
                (models.DrugInteraction.drug_a == current_norm) &
                (models.DrugInteraction.drug_b == new_drug_norm)
            )
        ).first()
        if interaction:
            interactions_found.append(interaction)

    return interactions_found


# ─────────────────────────────────────────────────────────────────────────────
# DRUG SEARCH (RxNorm autocomplete)
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/drugs/search")
async def drug_search(q: str, max_results: int = 10):
    """
    Autocomplete drug names using NLM RxNorm /approximateTerm.
    Accepts both generic names (e.g. 'acetaminophen') and brand/
    formulated names (e.g. 'Tylenol', 'Metformin 500mg').
    Returns list of {name, rxcui, synonym} for the frontend dropdown.
    """
    if not q or len(q) < 2:
        return []
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.get(
                f"{RXNORM_BASE}/approximateTerm.json",
                params={"term": q, "maxEntries": max_results, "option": 1}
            )
            data = r.json()
            candidates = data.get("approximateGroup", {}).get("candidate", [])
            # Deduplicate by name and pull rxcui
            seen = set()
            results = []
            for c in candidates:
                name = c.get("name", "").strip()
                rxcui = c.get("rxcui", "")
                if name and name.lower() not in seen:
                    seen.add(name.lower())
                    results.append({"name": name, "rxcui": rxcui})
            return results
    except Exception:
        return []  # Graceful fallback if RxNorm unreachable


# ─────────────────────────────────────────────────────────────────────────────
# CORE ROUTES
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"message": "MediLink AI API v2 — Phase 3 Active"}


# ── Auth ──────────────────────────────────────────────────────────────────────

@app.post("/register/customer", response_model=schemas.User)
def register_customer(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = models.User(
        email=user.email,
        hashed_password=pwd_context.hash(user.password),
        full_name=user.full_name,
        phone_number=user.phone_number,
        user_type="patient"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/register/business", response_model=schemas.User)
def register_business(request: schemas.BusinessRegisterRequest, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == request.user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = models.User(
        email=request.user.email,
        hashed_password=pwd_context.hash(request.user.password),
        full_name=request.user.full_name,
        phone_number=request.user.phone_number,
        user_type="pharmacist"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    new_pharmacy = models.Pharmacy(
        name=request.pharmacy.name,
        license_number=request.pharmacy.license_number,
        address=request.pharmacy.address,
        owner_id=new_user.id
    )
    db.add(new_pharmacy)
    db.commit()
    db.refresh(new_pharmacy)
    return new_user


@app.post("/login")
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == request.email).first()
    if not db_user or not pwd_context.verify(request.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "id": db_user.id,
        "email": db_user.email,
        "full_name": db_user.full_name,
        "user_type": db_user.user_type
    }


# ── Patients ──────────────────────────────────────────────────────────────────

@app.get("/patients/search", response_model=List[schemas.User])
def search_patients(query: str, db: Session = Depends(get_db)):
    results = db.query(models.User).filter(
        models.User.user_type == "patient",
        (models.User.full_name.contains(query) | models.User.phone_number.contains(query))
    ).limit(10).all()
    return results


@app.get("/patients/{patient_id}", response_model=schemas.User)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.User).filter(
        models.User.id == patient_id,
        models.User.user_type == "patient"
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


# ── Prescriptions / Medication History ───────────────────────────────────────

@app.get("/patients/{patient_id}/prescriptions", response_model=List[schemas.PrescriptionOut])
def get_patient_prescriptions(patient_id: int, db: Session = Depends(get_db)):
    """Retrieve a patient's full longitudinal medication history."""
    return db.query(models.Prescription).filter(
        models.Prescription.patient_id == patient_id
    ).order_by(models.Prescription.dispensed_at.desc()).all()


@app.get("/pharmacists/{pharmacist_id}/prescriptions", response_model=List[schemas.PrescriptionOut])
def get_pharmacist_prescriptions(pharmacist_id: int, db: Session = Depends(get_db)):
    """Retrieve recent dispenses by a pharmacist."""
    return db.query(models.Prescription).filter(
        models.Prescription.pharmacist_id == pharmacist_id
    ).order_by(models.Prescription.dispensed_at.desc()).limit(50).all()


@app.post("/prescriptions", response_model=schemas.PrescriptionOut)
async def dispense_medication(
    prescription: schemas.PrescriptionCreate,
    pharmacist_id: int,  # In a real system, derived from JWT token
    db: Session = Depends(get_db)
):
    """Log a new medication dispense event. Looks up RxNorm in the background."""
    # Verify patient exists
    patient = db.query(models.User).filter(
        models.User.id == prescription.patient_id,
        models.User.user_type == "patient"
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # RxNorm lookup — normalize the drug name via NIH/NLM free API
    rxcui = await lookup_rxcui(prescription.drug_name)

    # Get pharmacist's pharmacy
    pharmacist = db.query(models.User).filter(models.User.id == pharmacist_id).first()
    pharmacy_id = pharmacist.pharmacy.id if pharmacist and pharmacist.pharmacy else None

    new_rx = models.Prescription(
        patient_id=prescription.patient_id,
        pharmacist_id=pharmacist_id,
        pharmacy_id=pharmacy_id,
        drug_name=prescription.drug_name,
        rxcui=rxcui,
        dosage=prescription.dosage,
        frequency=prescription.frequency,
        duration_days=prescription.duration_days,
        indication=prescription.indication,
        notes=prescription.notes,
        quantity=prescription.quantity,
    )
    db.add(new_rx)

    # Deduct inventory if quantity is provided and pharmacy exists
    if pharmacy_id and prescription.quantity:
        inventory_item = db.query(models.InventoryItem).filter(
            models.InventoryItem.pharmacy_id == pharmacy_id,
            models.InventoryItem.drug_name == prescription.drug_name
        ).first()
        
        if inventory_item:
            inventory_item.stock_quantity -= prescription.quantity
        else:
            # Auto-create entry with negative stock if not tracked previously
            inventory_item = models.InventoryItem(
                pharmacy_id=pharmacy_id,
                drug_name=prescription.drug_name,
                rxcui=rxcui,
                stock_quantity=-prescription.quantity
            )
            db.add(inventory_item)

    db.commit()
    db.refresh(new_rx)
    return new_rx


# ── Inventory ─────────────────────────────────────────────────────────────────

@app.get("/inventory/{pharmacist_id}", response_model=List[schemas.InventoryItemOut])
def get_inventory(pharmacist_id: int, db: Session = Depends(get_db)):
    pharmacist = db.query(models.User).filter(models.User.id == pharmacist_id).first()
    pharmacy_id = pharmacist.pharmacy.id if pharmacist and pharmacist.pharmacy else None
    if not pharmacy_id:
        return []
    return db.query(models.InventoryItem).filter(models.InventoryItem.pharmacy_id == pharmacy_id).all()

@app.post("/inventory/{pharmacist_id}", response_model=schemas.InventoryItemOut)
def add_inventory(pharmacist_id: int, item: schemas.InventoryItemCreate, db: Session = Depends(get_db)):
    pharmacist = db.query(models.User).filter(models.User.id == pharmacist_id).first()
    pharmacy_id = pharmacist.pharmacy.id if pharmacist and pharmacist.pharmacy else None
    if not pharmacy_id:
        raise HTTPException(status_code=400, detail="Pharmacist does not have an associated pharmacy")
        
    inventory_item = db.query(models.InventoryItem).filter(
        models.InventoryItem.pharmacy_id == pharmacy_id,
        models.InventoryItem.drug_name == item.drug_name
    ).first()
    
    if inventory_item:
        current_qty = inventory_item.stock_quantity
        new_qty = item.stock_quantity
        total_qty = current_qty + new_qty

        if total_qty > 0 and item.purchase_price:
            inventory_item.average_purchase_price = (
                (inventory_item.average_purchase_price or 0.0) * current_qty + 
                item.purchase_price * new_qty
            ) / total_qty
        
        if total_qty > 0 and item.selling_price:
            inventory_item.average_selling_price = (
                (inventory_item.average_selling_price or 0.0) * current_qty + 
                item.selling_price * new_qty
            ) / total_qty

        inventory_item.stock_quantity = total_qty
        inventory_item.low_stock_threshold = item.low_stock_threshold
        inventory_item.purchase_price = item.purchase_price
        inventory_item.selling_price = item.selling_price
        inventory_item.last_restocked_at = datetime.utcnow()
    else:
        inventory_item = models.InventoryItem(
            pharmacy_id=pharmacy_id,
            **item.dict()
        )
        if inventory_item.purchase_price:
            inventory_item.average_purchase_price = inventory_item.purchase_price
        if inventory_item.selling_price:
            inventory_item.average_selling_price = inventory_item.selling_price
        db.add(inventory_item)
    
    db.commit()
    db.refresh(inventory_item)
    return inventory_item

@app.get("/inventory/{pharmacist_id}/alerts", response_model=List[schemas.InventoryItemOut])
def get_inventory_alerts(pharmacist_id: int, db: Session = Depends(get_db)):
    pharmacist = db.query(models.User).filter(models.User.id == pharmacist_id).first()
    pharmacy_id = pharmacist.pharmacy.id if pharmacist and pharmacist.pharmacy else None
    if not pharmacy_id:
        return []
        
    return db.query(models.InventoryItem).filter(
        models.InventoryItem.pharmacy_id == pharmacy_id,
        models.InventoryItem.stock_quantity < models.InventoryItem.low_stock_threshold
    ).all()


# ── AI Safety Check ───────────────────────────────────────────────────────────

@app.post("/safety/check", response_model=schemas.SafetyCheckResponse)
async def safety_check(request: schemas.SafetyCheckRequest, db: Session = Depends(get_db)):
    """
    AI Drug Safety Check (Phase 3 Core Feature).
    Uses Together API (DeepSeek-V4-Pro) to detect interactions and suggest alternatives.
    """
    # Get active medications for the patient
    active_prescriptions = db.query(models.Prescription).filter(
        models.Prescription.patient_id == request.patient_id,
        models.Prescription.is_active == True
    ).all()

    current_drugs = [rx.drug_name for rx in active_prescriptions]

    # Lookup RxNorm for the new drug
    rxcui = await lookup_rxcui(request.new_drug)

    interactions = []
    overall_risk = "safe"
    summary = f"No known interactions found because patient has no current medications."

    if current_drugs:
        prompt = f"""
        Analyze the potential drug interactions between the new drug '{request.new_drug}' and the patient's current medications: {', '.join(current_drugs)}.
        Also provide safe alternatives or suggestions if interactions exist.
        Return ONLY valid JSON with no markdown formatting.
        Format:
        {{
            "interactions": [
                {{
                    "drug_a": "Name",
                    "drug_b": "Name",
                    "severity": "high",
                    "description": "Explanation",
                    "recommendation": "What to do or safe alternatives",
                    "source": "DeepSeek AI"
                }}
            ],
            "overall_risk": "high",
            "summary": "Overall summary"
        }}
        """
        headers = {
            "Authorization": f"Bearer {TOGETHER_API_KEY}",
            "Content-Type": "application/json"
        }
        data = {
            "model": "deepseek-ai/DeepSeek-V4-Pro",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.1,
            "response_format": {"type": "json_object"}
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post("https://api.together.xyz/v1/chat/completions", headers=headers, json=data, timeout=30.0)
                response.raise_for_status()
                
                # Check for output
                output_content = response.json()["choices"][0]["message"]["content"]
                
                # Sometime models wrap json in markdown
                if output_content.startswith("```json"):
                    output_content = output_content[7:-3]
                elif output_content.startswith("```"):
                    output_content = output_content[3:-3]
                
                result_dict = json.loads(output_content.strip())
                
                interactions = [
                    schemas.InteractionResult(**i) for i in result_dict.get("interactions", [])
                ]
                overall_risk = result_dict.get("overall_risk", "safe").lower()
                summary = result_dict.get("summary", "Analysis complete.")
            except Exception as e:
                print(f"Error querying Together API: {e}")
                overall_risk = "unknown"
                summary = f"Error performing AI safety check using Together API. Is TOGETHER_API_KEY set? Error: {e}"

    return schemas.SafetyCheckResponse(
        patient_id=request.patient_id,
        new_drug=request.new_drug,
        rxcui=rxcui,
        current_medications=current_drugs,
        interactions=interactions,
        overall_risk=overall_risk,
        summary=summary,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
