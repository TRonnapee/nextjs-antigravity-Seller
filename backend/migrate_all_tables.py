from sqlalchemy import text
from database import engine
import os

DB_NAME = os.getenv('DB_NAME', 'project_db')

# Define all required tables and their columns
tables_schema = {
    'products': {
        'id': 'INT AUTO_INCREMENT PRIMARY KEY',
        'seller_id': 'INT NOT NULL',
        'name': 'VARCHAR(255) NOT NULL',
        'description': 'TEXT',
        'category': 'VARCHAR(100) NOT NULL',
        'attributes': 'JSON DEFAULT NULL',
        'status': "VARCHAR(50) DEFAULT 'draft'",
        'created_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        'updated_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    },
    'product_variants': {
        'id': 'INT AUTO_INCREMENT PRIMARY KEY',
        'product_id': 'INT NOT NULL',
        'sku': 'VARCHAR(100) NOT NULL UNIQUE',
        'price': 'INT NOT NULL',
        'stock': 'INT DEFAULT 0',
        'attributes': 'JSON NOT NULL',
        'image_url': 'VARCHAR(255)'
    },
    'product_images': {
        'id': 'INT AUTO_INCREMENT PRIMARY KEY',
        'product_id': 'INT NOT NULL',
        'url': 'VARCHAR(255) NOT NULL',
        'is_primary': 'BOOLEAN DEFAULT FALSE'
    }
}

with engine.connect() as conn:
    for table_name, columns in tables_schema.items():
        print(f"\n=== Checking table: {table_name} ===")
        
        # Get existing columns
        get_cols_sql = text("""
            SELECT COLUMN_NAME 
            FROM information_schema.COLUMNS 
            WHERE TABLE_SCHEMA = :db AND TABLE_NAME = :table_name
        """)
        existing = {row['COLUMN_NAME'] for row in conn.execute(
            get_cols_sql, {"db": DB_NAME, "table_name": table_name}
        ).mappings()}
        print(f"Existing columns: {existing}")

        # Add missing columns
        for col_name, col_def in columns.items():
            if col_name not in existing and col_name != 'id':  # id is primary key, skip
                print(f"  Adding column {col_name}...")
                try:
                    alter_sql = text(f'ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}')
                    conn.execute(alter_sql)
                    print(f"    ✓ Added {col_name}")
                except Exception as err:
                    print(f"    ✗ Error adding {col_name}: {err}")

    # Add foreign keys if missing
    print("\n=== Adding foreign key constraints ===")
    
    fk_constraints = [
        {
            'table': 'products',
            'column': 'seller_id',
            'ref_table': 'users',
            'ref_column': 'id',
            'constraint_name': 'fk_products_seller_id'
        },
        {
            'table': 'product_variants',
            'column': 'product_id',
            'ref_table': 'products',
            'ref_column': 'id',
            'constraint_name': 'fk_product_variants_product_id'
        },
        {
            'table': 'product_images',
            'column': 'product_id',
            'ref_table': 'products',
            'ref_column': 'id',
            'constraint_name': 'fk_product_images_product_id'
        }
    ]
    
    for fk in fk_constraints:
        check_fk_sql = text("""
            SELECT CONSTRAINT_NAME 
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_SCHEMA = :db AND TABLE_NAME = :table AND COLUMN_NAME = :col 
            AND REFERENCED_TABLE_NAME = :ref_table
        """)
        fk_exists = bool(conn.execute(check_fk_sql, {
            "db": DB_NAME,
            "table": fk['table'],
            "col": fk['column'],
            "ref_table": fk['ref_table']
        }).first())
        
        if not fk_exists:
            print(f"  Adding FK: {fk['constraint_name']}...")
            try:
                fk_sql = text(f"""
                    ALTER TABLE {fk['table']} 
                    ADD CONSTRAINT {fk['constraint_name']} 
                    FOREIGN KEY ({fk['column']}) 
                    REFERENCES {fk['ref_table']}({fk['ref_column']}) 
                    ON DELETE CASCADE
                """)
                conn.execute(fk_sql)
                print(f"    ✓ FK added")
            except Exception as fk_err:
                print(f"    ✗ Error adding FK: {fk_err}")
    
    conn.commit()

print("\n✓ Migration complete!")
