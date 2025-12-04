from sqlalchemy.orm import Session
from backend.database import SessionLocal, engine
from backend import models

# Create tables (just in case, though they exist)
# models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

from backend.routers.auth import get_password_hash

try:
    print("Attempting to insert user with hash...")
    hashed_password = get_password_hash("password123")
    print(f"Hash generated: {hashed_password}")
    
    new_user = models.User(
        name="Debug User Hash",
        email="debughash@example.com",
        password=hashed_password,
        phone="0812345678"
    )
    db.add(new_user)
    db.commit()
    print("User inserted successfully.")
except Exception as e:
    print(f"Error inserting user: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
