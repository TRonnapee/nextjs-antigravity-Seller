from sqlalchemy import text
from database import engine

with engine.connect() as conn:
    # Get the first variant ID for seller_id=2
    get_variant = text("""
        SELECT pv.id
        FROM product_variants pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = 2
        LIMIT 1
    """)
    variant_result = conn.execute(get_variant).first()
    
    if not variant_result:
        print("No variants found for seller_id=2")
        exit(1)
    
    variant_id = variant_result[0]
    
    # Update that variant to have 0 stock
    update_variant = text("UPDATE product_variants SET stock = 0 WHERE id = :id")
    conn.execute(update_variant, {"id": variant_id})
    conn.commit()
    
    # Check result
    check = text("""
        SELECT pv.id, pv.sku, pv.stock, p.seller_id
        FROM product_variants pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = 2
        LIMIT 3
    """)
    rows = conn.execute(check).fetchall()
    
    print("Variants for seller_id=2 after update:")
    for row in rows:
        print(f"  Variant {row[0]}: {row[1]}, stock={row[2]}")

print("Done! Now the dashboard should show 1 Sold Out variant.")
