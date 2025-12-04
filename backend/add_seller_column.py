from sqlalchemy import text
from database import engine
import os

DB_NAME = os.getenv('DB_NAME', 'project_db')

with engine.connect() as conn:
    # Check if column exists
    check_sql = text("SELECT COUNT(*) as col_count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = :db AND TABLE_NAME = 'products' AND COLUMN_NAME = 'seller_id'")
    res = conn.execute(check_sql, {"db": DB_NAME}).mappings().first()
    col_count = res['col_count'] if res else 0

    if col_count and int(col_count) > 0:
        print('Column seller_id already exists on products table.')
    else:
        print('Adding seller_id column to products...')
        try:
            conn.execute(text('ALTER TABLE products ADD COLUMN seller_id INT NULL'))
            print('Column added. Adding foreign key constraint...')
            # Add FK constraint (name fk_products_seller_id)
            try:
                conn.execute(text('ALTER TABLE products ADD CONSTRAINT fk_products_seller_id FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE'))
                print('Foreign key constraint added.')
            except Exception as fk_err:
                print('Could not add foreign key constraint:', fk_err)
            # Optionally, if you want to enforce NOT NULL, you can run modify after fixing data
            print('Done. You may want to populate seller_id for existing rows and then ALTER COLUMN to NOT NULL if appropriate.')
        except Exception as err:
            print('Error while altering table:', err)

print('Finished.')
