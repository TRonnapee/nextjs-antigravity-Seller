from sqlalchemy import create_engine, text
from backend.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

with engine.connect() as connection:
    print("Adding updated_at column to users table...")
    try:
        connection.execute(text("ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"))
        print("Column added successfully.")
    except Exception as e:
        print(f"Error: {e}")
