from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas

router = APIRouter(
    prefix="/api/user",
    tags=["user"]
)

# Profile Management
@router.put("/profile")
def update_profile(data: schemas.UserBase, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.name = data.name
    user.phone = data.phone
    db.commit()
    db.refresh(user)
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone
        }
    }

# Address Management
@router.get("/address")
def get_addresses(email: str, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    addresses = db.query(models.Address).filter(models.Address.user_id == user.id).order_by(models.Address.is_default.desc(), models.Address.created_at.desc()).all()
    return {"addresses": addresses}

@router.post("/address", status_code=status.HTTP_201_CREATED)
def add_address(address: schemas.AddressCreate, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == address.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if address.isDefault:
        # Set all other addresses to not default
        db.query(models.Address).filter(models.Address.user_id == user.id).update({"is_default": False})
    
    new_address = models.Address(
        user_id=user.id,
        name=address.name,
        phone=address.phone,
        address=address.address,
        subdistrict=address.subdistrict,
        district=address.district,
        province=address.province,
        zipcode=address.zipcode,
        label=address.label,
        is_default=address.isDefault
    )
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    
    return {"message": "Address added successfully", "addressId": new_address.id}

@router.put("/address")
def update_address(address: schemas.AddressUpdate, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == address.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    existing_address = db.query(models.Address).filter(models.Address.id == address.id, models.Address.user_id == user.id).first()
    if not existing_address:
        raise HTTPException(status_code=404, detail="Address not found or unauthorized")
    
    if address.isDefault:
        # Set all other addresses to not default
        db.query(models.Address).filter(models.Address.user_id == user.id).update({"is_default": False})
    
    existing_address.name = address.name
    existing_address.phone = address.phone
    existing_address.address = address.address
    existing_address.subdistrict = address.subdistrict
    existing_address.district = address.district
    existing_address.province = address.province
    existing_address.zipcode = address.zipcode
    existing_address.label = address.label
    existing_address.is_default = address.isDefault
    
    db.commit()
    
    return {"message": "Address updated successfully"}

@router.delete("/address")
def delete_address(id: int, email: str, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    result = db.query(models.Address).filter(models.Address.id == id, models.Address.user_id == user.id).delete()
    if result == 0:
        raise HTTPException(status_code=404, detail="Address not found or unauthorized")
    
    db.commit()
    
    return {"message": "Address deleted successfully"}
