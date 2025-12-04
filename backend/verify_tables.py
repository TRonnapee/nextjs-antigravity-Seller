from database import engine
from sqlalchemy import inspect

def verify_tables():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print("Existing tables:", tables)
    
    required_tables = ["products", "product_variants", "product_images", "orders", "order_items"]
    missing = [t for t in required_tables if t not in tables]
    
    if missing:
        print(f"Missing tables: {missing}")
    else:
        print("All required tables found!")

if __name__ == "__main__":
    verify_tables()
