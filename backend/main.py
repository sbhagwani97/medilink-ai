from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

import models, schemas, database
from database import engine, get_db
from passlib.context import CryptContext

# Initialize database
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MediLink AI API")

# Password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For PoC, allow all. In production, restrict to frontend URL.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to MediLink AI API"}

# Registration Endpoints
@app.post("/register/customer", response_model=schemas.User)
def register_customer(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = pwd_context.hash(user.password)
    new_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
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
    # 1. Register User (Pharmacist)
    db_user = db.query(models.User).filter(models.User.email == request.user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = pwd_context.hash(request.user.password)
    new_user = models.User(
        email=request.user.email,
        hashed_password=hashed_password,
        full_name=request.user.full_name,
        phone_number=request.user.phone_number,
        user_type="pharmacist"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 2. Register Pharmacy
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

def get_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()

@app.get("/patients/search", response_model=List[schemas.User])
def search_patients(query: str, db: Session = Depends(get_db)):
    # Search for patients whose full_name or phone_number contains the query
    results = db.query(models.User).filter(
        models.User.user_type == "patient",
        (models.User.full_name.contains(query) | models.User.phone_number.contains(query))
    ).limit(10).all()
    return results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
