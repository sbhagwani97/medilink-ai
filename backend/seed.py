import models
from database import SessionLocal, engine
from passlib.context import CryptContext

# Initialize database
models.Base.metadata.create_all(bind=engine)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed_data():
    db = SessionLocal()
    
    # Check if test user exists
    test_email = "test@pharmacy.com"
    db_user = db.query(models.User).filter(models.User.email == test_email).first()
    
    if not db_user:
        # 1. Create Test Pharmacist
        hashed_password = pwd_context.hash("password123")
        new_user = models.User(
            email=test_email,
            hashed_password=hashed_password,
            full_name="Dr. Shivam Test",
            phone_number="+1 234 567 890",
            user_type="pharmacist"
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        # 2. Create Test Pharmacy
        new_pharmacy = models.Pharmacy(
            name="MediLink Test Pharmacy",
            license_number="LIC-999-XYZ",
            address="123 AI Street, Tech City, 560001",
            owner_id=new_user.id
        )
        db.add(new_pharmacy)
        
        # 3. Create a Test Patient for them to see in the dashboard
        patient_password = pwd_context.hash("patient123")
        test_patient = models.User(
            email="patient@example.com",
            hashed_password=patient_password,
            full_name="Jane Doe",
            phone_number="+1 987 654 321",
            user_type="patient"
        )
        db.add(test_patient)
        
        db.commit()
        print("Test data seeded successfully!")
        print(f"Login: {test_email}")
        print("Password: password123")
    else:
        print("Test data already exists.")
    
    db.close()

if __name__ == "__main__":
    seed_data()
