"""
MediLink AI — Seed Script (Phase 3)
====================================
Seeds:
  1. Test pharmacist + pharmacy
  2. Test patient: Jane Doe
  3. Jane's longitudinal medication history (4 prescriptions)
  4. Drug interaction knowledge base (curated from FDA labels & clinical guidelines)
     — This is the local "drug DB" used by the AI Safety Check endpoint.
     — Real-world upgrade path: sync from NLM RxNorm/RxClass or Micromedex periodically.
"""

import models
from database import SessionLocal, engine
from passlib.context import CryptContext
from datetime import datetime, timedelta

models.Base.metadata.create_all(bind=engine)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ─────────────────────────────────────────────────────────────────────────────
# Drug Interaction Knowledge Base
# Source: FDA drug labels, clinical pharmacology guidelines
# Format: all lowercase, symmetric pairs
# ─────────────────────────────────────────────────────────────────────────────
DRUG_INTERACTIONS = [
    # ── HIGH SEVERITY ────────────────────────────────────────────────────────
    {
        "drug_a": "warfarin",
        "drug_b": "aspirin",
        "severity": "high",
        "description": "Concurrent use of Warfarin and Aspirin significantly increases the risk of major bleeding events, including GI hemorrhage and intracranial bleeding. Aspirin inhibits platelet aggregation while Warfarin inhibits clotting factors.",
        "recommendation": "Avoid concurrent use unless directed by a physician. If co-prescribed, use the lowest effective aspirin dose and monitor INR closely.",
        "source": "FDA Drug Label / CPIC Guidelines",
    },
    {
        "drug_a": "warfarin",
        "drug_b": "ibuprofen",
        "severity": "high",
        "description": "NSAIDs like Ibuprofen inhibit platelet function and can cause GI mucosal damage, amplifying Warfarin's anticoagulant effect and increasing bleeding risk.",
        "recommendation": "Avoid combination. Use paracetamol (acetaminophen) as a safer analgesic alternative for patients on Warfarin.",
        "source": "FDA Drug Label",
    },
    {
        "drug_a": "methotrexate",
        "drug_b": "nsaids",
        "severity": "high",
        "description": "NSAIDs reduce renal clearance of Methotrexate, leading to potentially toxic plasma concentrations causing bone marrow suppression and hepatotoxicity.",
        "recommendation": "Combination is contraindicated. If anti-inflammatory therapy is needed, consult oncologist.",
        "source": "Micromedex / FDA Label",
    },
    {
        "drug_a": "simvastatin",
        "drug_b": "clarithromycin",
        "severity": "high",
        "description": "Clarithromycin inhibits CYP3A4, the enzyme responsible for Simvastatin metabolism. Co-administration dramatically increases Simvastatin plasma levels, causing risk of rhabdomyolysis.",
        "recommendation": "Suspend Simvastatin during Clarithromycin therapy. Switch to a non-CYP3A4-metabolized statin (e.g., pravastatin) if ongoing statin therapy is required.",
        "source": "FDA Drug Safety Communication",
    },
    {
        "drug_a": "ssri",
        "drug_b": "tramadol",
        "severity": "high",
        "description": "Combining SSRIs with Tramadol significantly increases the risk of serotonin syndrome — a potentially life-threatening condition characterized by agitation, hyperthermia, tachycardia, and seizures.",
        "recommendation": "Avoid combination. If pain management is needed for a patient on SSRIs, choose alternative non-serotonergic analgesics.",
        "source": "FDA Drug Safety Communication 2022",
    },

    # ── MODERATE SEVERITY ────────────────────────────────────────────────────
    {
        "drug_a": "aspirin",
        "drug_b": "ibuprofen",
        "severity": "moderate",
        "description": "Ibuprofen can interfere with the antiplatelet effect of low-dose Aspirin by competing for COX-1 binding, potentially reducing its cardioprotective benefits.",
        "recommendation": "If both are needed, take Aspirin at least 2 hours before Ibuprofen. Consider alternative analgesics.",
        "source": "FDA Advisory",
    },
    {
        "drug_a": "metformin",
        "drug_b": "alcohol",
        "severity": "moderate",
        "description": "Alcohol potentiates Metformin's effect on lactate metabolism, increasing the risk of lactic acidosis, especially in patients with renal impairment.",
        "recommendation": "Advise patient to avoid alcohol while on Metformin. Reinforce during counseling.",
        "source": "FDA Drug Label",
    },
    {
        "drug_a": "lisinopril",
        "drug_b": "potassium",
        "severity": "moderate",
        "description": "ACE inhibitors like Lisinopril reduce potassium excretion. Concurrent potassium supplementation can lead to hyperkalemia (elevated serum K+), causing cardiac arrhythmias.",
        "recommendation": "Monitor serum potassium levels regularly. Avoid high-potassium foods and supplements unless directed by physician.",
        "source": "Clinical Guidelines",
    },
    {
        "drug_a": "ciprofloxacin",
        "drug_b": "antacid",
        "severity": "moderate",
        "description": "Antacids containing aluminum or magnesium chelate Ciprofloxacin in the gut, reducing its oral bioavailability by up to 90%.",
        "recommendation": "Administer Ciprofloxacin at least 2 hours before or 6 hours after antacid use.",
        "source": "FDA Drug Label",
    },
    {
        "drug_a": "amlodipine",
        "drug_b": "simvastatin",
        "severity": "moderate",
        "description": "Amlodipine inhibits CYP3A4 and can increase Simvastatin exposure by ~77%, increasing myopathy risk. FDA limits Simvastatin dose to 20mg when co-administered.",
        "recommendation": "Limit Simvastatin to 20mg/day or switch to an alternative statin not metabolized by CYP3A4.",
        "source": "FDA Drug Safety Communication",
    },
    {
        "drug_a": "sertraline",
        "drug_b": "ibuprofen",
        "severity": "moderate",
        "description": "SSRIs like Sertraline combined with NSAIDs increase the risk of upper GI bleeding by inhibiting platelet serotonin uptake.",
        "recommendation": "If analgesic is needed, use acetaminophen. Add a PPI (e.g., omeprazole) if NSAID use is unavoidable.",
        "source": "Clinical Pharmacology Review",
    },

    # ── LOW SEVERITY ─────────────────────────────────────────────────────────
    {
        "drug_a": "metformin",
        "drug_b": "lisinopril",
        "severity": "low",
        "description": "ACE inhibitors can occasionally cause a modest drop in blood glucose in diabetic patients on Metformin, enhancing hypoglycemic risk.",
        "recommendation": "Monitor blood glucose more frequently when starting or adjusting doses of either drug.",
        "source": "Clinical observation",
    },
    {
        "drug_a": "atorvastatin",
        "drug_b": "amlodipine",
        "severity": "low",
        "description": "Amlodipine modestly increases Atorvastatin plasma concentrations via CYP3A4 inhibition, but the interaction is less severe than with Simvastatin.",
        "recommendation": "No dose adjustment necessary. Monitor for signs of muscle pain or weakness.",
        "source": "FDA Drug Label",
    },
]


# ─────────────────────────────────────────────────────────────────────────────
# Jane Doe's Medication History (test data)
# ─────────────────────────────────────────────────────────────────────────────
JANE_PRESCRIPTIONS = [
    {
        "drug_name": "Metformin",
        "rxcui": "860975",  # Pre-looked-up RxNorm CUI for Metformin 500mg
        "dosage": "500mg",
        "frequency": "Twice daily with meals",
        "duration_days": 90,
        "indication": "Type 2 Diabetes management",
        "notes": "Patient counseled on diet and lifestyle modifications.",
        "dispensed_at": datetime.utcnow() - timedelta(days=120),
        "is_active": True,
        "quantity": 180,
    },
    {
        "drug_name": "Lisinopril",
        "rxcui": "314077",  # RxNorm CUI for Lisinopril 10mg
        "dosage": "10mg",
        "frequency": "Once daily in the morning",
        "duration_days": 90,
        "indication": "Hypertension",
        "notes": "Monitor BP and serum potassium. Avoid potassium supplements.",
        "dispensed_at": datetime.utcnow() - timedelta(days=90),
        "is_active": True,
        "quantity": 90,
    },
    {
        "drug_name": "Aspirin",
        "rxcui": "1191",  # RxNorm CUI for Aspirin
        "dosage": "81mg",
        "frequency": "Once daily",
        "duration_days": 180,
        "indication": "Cardiovascular protection (anti-platelet)",
        "notes": "Low-dose prophylactic use. Avoid NSAIDs.",
        "dispensed_at": datetime.utcnow() - timedelta(days=60),
        "is_active": True,
        "quantity": 180,
    },
    {
        "drug_name": "Sertraline",
        "rxcui": "36437",  # RxNorm CUI for Sertraline
        "dosage": "50mg",
        "frequency": "Once daily at bedtime",
        "duration_days": 60,
        "indication": "Depression / Generalized Anxiety",
        "notes": "Titrated from 25mg. Patient to avoid alcohol. Mood reassessment in 4 weeks.",
        "dispensed_at": datetime.utcnow() - timedelta(days=30),
        "is_active": True,
        "quantity": 60,
    },
]


def seed_data():
    db = SessionLocal()

    # ── 1. Test Pharmacist ────────────────────────────────────────────────────
    test_email = "test@pharmacy.com"
    pharmacist = db.query(models.User).filter(models.User.email == test_email).first()

    if not pharmacist:
        pharmacist = models.User(
            email=test_email,
            hashed_password=pwd_context.hash("password123"),
            full_name="Dr. Shivam Test",
            phone_number="+1 234 567 890",
            user_type="pharmacist"
        )
        db.add(pharmacist)
        db.commit()
        db.refresh(pharmacist)

        pharmacy = models.Pharmacy(
            name="MediLink Test Pharmacy",
            license_number="LIC-999-XYZ",
            address="123 AI Street, Tech City, 560001",
            owner_id=pharmacist.id
        )
        db.add(pharmacy)
        db.commit()
        db.refresh(pharmacy)
        print(f"✅ Pharmacist created: {test_email}")
    else:
        pharmacy = pharmacist.pharmacy
        print("ℹ️  Pharmacist already exists.")

    # ── 2. Jane Doe (test patient) ────────────────────────────────────────────
    jane_email = "patient@example.com"
    jane = db.query(models.User).filter(models.User.email == jane_email).first()

    if not jane:
        jane = models.User(
            email=jane_email,
            hashed_password=pwd_context.hash("patient123"),
            full_name="Jane Doe",
            phone_number="+1 987 654 321",
            user_type="patient"
        )
        db.add(jane)
        db.commit()
        db.refresh(jane)
        print(f"✅ Patient created: Jane Doe (ID: {jane.id})")
    else:
        print(f"ℹ️  Jane Doe already exists (ID: {jane.id})")

    # ── 3. Jane's Medication History ──────────────────────────────────────────
    existing_rx_count = db.query(models.Prescription).filter(
        models.Prescription.patient_id == jane.id
    ).count()

    if existing_rx_count == 0:
        for rx_data in JANE_PRESCRIPTIONS:
            rx = models.Prescription(
                patient_id=jane.id,
                pharmacist_id=pharmacist.id,
                pharmacy_id=pharmacy.id if pharmacy else None,
                **rx_data
            )
            db.add(rx)
        db.commit()
        print(f"✅ Added {len(JANE_PRESCRIPTIONS)} prescriptions for Jane Doe")
    else:
        print(f"ℹ️  Jane already has {existing_rx_count} prescription(s).")

    # ── 3.5 Inventory items ──────────────────────────────────────────────────
    existing_inventory = db.query(models.InventoryItem).count()
    if existing_inventory == 0 and pharmacy:
        inventory_data = [
            {"drug_name": "Warfarin", "rxcui": "11289", "stock_quantity": 500, "low_stock_threshold": 100},
            {"drug_name": "Metformin", "rxcui": "860975", "stock_quantity": 1000, "low_stock_threshold": 200},
            {"drug_name": "Lisinopril", "rxcui": "314077", "stock_quantity": 50, "low_stock_threshold": 100}, # low stock!
        ]
        for inv in inventory_data:
            db.add(models.InventoryItem(pharmacy_id=pharmacy.id, **inv))
        db.commit()
        print("✅ Seeded inventory items")

    # ── 4. Drug Interaction Knowledge Base ───────────────────────────────────
    existing_interactions = db.query(models.DrugInteraction).count()

    if existing_interactions == 0:
        for item in DRUG_INTERACTIONS:
            interaction = models.DrugInteraction(**item)
            db.add(interaction)
        db.commit()
        print(f"✅ Seeded {len(DRUG_INTERACTIONS)} drug interaction rules")
    else:
        print(f"ℹ️  Drug interaction DB already has {existing_interactions} rules.")

    db.close()
    print("\n🎉 Seed complete!")
    print("   Login: test@pharmacy.com / password123")
    print("   Patient: Jane Doe (search 'Jane' in dashboard)")


if __name__ == "__main__":
    seed_data()
