from sqlalchemy import text
from database import engine
import os

DB_NAME = os.getenv('DB_NAME', 'project_db')

# List of columns that should exist in products table (from models.py)
required_columns = {
    'seller_id': 'INT NOT NULL',
    'name': 'VARCHAR(255) NOT NULL',
    'description': 'TEXT',
    'category': 'VARCHAR(100) NOT NULL',
    'attributes': 'JSON DEFAULT NULL',
    'status': "VARCHAR(50) DEFAULT 'draft'",
    'created_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
    'updated_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
}

with engine.connect() as conn:
    # Get existing columns
    get_cols_sql = text("""
        SELECT COLUMN_NAME 
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = :db AND TABLE_NAME = 'products'
    """)
    existing = {row['COLUMN_NAME'] for row in conn.execute(get_cols_sql, {"db": DB_NAME}).mappings()}
    print(f"Existing columns in products: {existing}")

    # Add missing columns
    for col_name, col_def in required_columns.items():
        if col_name not in existing:
            print(f"Adding column {col_name}...")
            try:
                alter_sql = text(f'ALTER TABLE products ADD COLUMN {col_name} {col_def}')
                conn.execute(alter_sql)
                print(f"  ✓ Added {col_name}")
            except Exception as err:
                print(f"  ✗ Error adding {col_name}: {err}")
    
    # Add foreign key if it doesn't exist
    check_fk_sql = text("""
        SELECT CONSTRAINT_NAME 
        FROM information_schema.KEY_COLUMN_USAGE 
        WHERE TABLE_SCHEMA = :db AND TABLE_NAME = 'products' AND COLUMN_NAME = 'seller_id' AND REFERENCED_TABLE_NAME = 'users'
    """)
    fk_exists = bool(conn.execute(check_fk_sql, {"db": DB_NAME}).first())
    
    if not fk_exists:
        print("Adding foreign key constraint...")
        try:
            fk_sql = text('ALTER TABLE products ADD CONSTRAINT fk_products_seller_id FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE')
            conn.execute(fk_sql)
            print("  ✓ Foreign key added")
        except Exception as fk_err:
            print(f"  ✗ Error adding FK: {fk_err}")
    
    conn.commit()

print("\n✓ Migration complete!")
