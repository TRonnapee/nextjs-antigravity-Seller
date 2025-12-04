from sqlalchemy import text
from database import engine
import os

DB_NAME = os.getenv('DB_NAME', 'project_db')

with engine.connect() as conn:
    # Check product_images.url
    q = text("""
        SELECT COLUMN_NAME, COLUMN_TYPE
        FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = :db AND TABLE_NAME = :table AND COLUMN_NAME = :col
    """)

    for table, col in [('product_images', 'url'), ('product_variants', 'image_url')]:
        row = conn.execute(q, {"db": DB_NAME, "table": table, "col": col}).mappings().first()
        if not row:
            print(f"Column {table}.{col} not found — skipping.")
            continue
        current_type = row['COLUMN_TYPE']
        print(f"{table}.{col} current type: {current_type}")
        # If already MEDIUMTEXT or LONGTEXT, skip
        if 'mediumtext' in current_type.lower() or 'longtext' in current_type.lower():
            print(f"{table}.{col} already wide enough — no change needed.")
            continue
        try:
            print(f"Altering {table}.{col} => MEDIUMTEXT ...")
            alter = text(f"ALTER TABLE {table} MODIFY COLUMN {col} MEDIUMTEXT")
            conn.execute(alter)
            print(f"  ✓ Altered {table}.{col} to MEDIUMTEXT")
        except Exception as e:
            print(f"  ✗ Error altering {table}.{col}: {e}")

    conn.commit()

print("Done.")
