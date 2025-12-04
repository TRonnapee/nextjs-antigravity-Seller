from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import database, models, schemas
from passlib.context import CryptContext

router = APIRouter(
    prefix="/api/auth",
    tags=["auth"]
)

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    try:
        # Check if user already exists
        db_user = db.query(models.User).filter(models.User.email == user.email).first()
        if db_user:
            raise HTTPException(status_code=409, detail="User already exists")
        
        # Create new user
        hashed_password = get_password_hash(user.password)
        new_user = models.User(
            name=user.name,
            email=user.email,
            password=hashed_password,
            phone=user.phone
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return {"message": "User created successfully"}
    except Exception as e:
        print(f"Signup Error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/signin")
def signin(user_credentials: schemas.UserLogin, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(user_credentials.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # In a real app, return JWT here. For now, matching existing API response.
    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone
        }
    }

@router.post("/change-password")
def change_password(data: schemas.UserChangePassword, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.id == data.userId).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not verify_password(data.oldPassword, user.password):
        raise HTTPException(status_code=401, detail="Incorrect old password")
    
    user.password = get_password_hash(data.newPassword)
    db.commit()
    
    return {"message": "Password updated successfully"}
