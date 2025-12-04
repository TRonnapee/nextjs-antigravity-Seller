from sqlalchemy import text
from database import engine
import os

DB_NAME = os.getenv('DB_NAME', 'project_db')

with engine.connect() as conn:
    # Check if price column exists
    check_sql = text("""
        SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_TYPE
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = :db AND TABLE_NAME = 'products' AND COLUMN_NAME = 'price'
    """)
    row = conn.execute(check_sql, {"db": DB_NAME}).mappings().first()

    if not row:
        print("No 'price' column found on 'products' table. No action needed.")
    else:
        print("Found 'price' column:")
        print(dict(row))
        is_nullable = row['IS_NULLABLE']
        col_default = row['COLUMN_DEFAULT']
        col_type = row['COLUMN_TYPE']

        actions = []
        # If column is not nullable and has no default, set a default 0
        if is_nullable == 'NO' and col_default is None:
            print("Altering column to set DEFAULT 0...")
            try:
                alter_sql = text("ALTER TABLE products MODIFY COLUMN price INT DEFAULT 0")
                conn.execute(alter_sql)
                print("  ✓ Set DEFAULT 0 for products.price")
            except Exception as e:
                print("  ✗ Error setting default:", e)
        # If column is nullable and no default, optionally set default
        elif is_nullable == 'YES' and col_default is None:
            print("Altering column to set DEFAULT 0 (keeps NULL allowed)...")
            try:
                alter_sql = text("ALTER TABLE products MODIFY COLUMN price INT DEFAULT 0 NULL")
                conn.execute(alter_sql)
                print("  ✓ Set DEFAULT 0 for products.price (nullable)")
            except Exception as e:
                print("  ✗ Error setting default (nullable):", e)
        else:
            print("products.price already has defaults or is nullable — no change needed.")

    conn.commit()

print("Done.")
