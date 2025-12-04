from sqlalchemy import text
from database import engine
import os
from datetime import datetime

DB_NAME = os.getenv('DB_NAME', 'project_db')
seller_id = 2
buyer_id = 1

with engine.connect() as conn:
    # Check if seller exists
    check_seller = text("SELECT id FROM users WHERE id = :id")
    seller = conn.execute(check_seller, {"id": seller_id}).first()
    if not seller:
        print(f"Seller with ID {seller_id} not found!")
        exit(1)

    # Check if buyer exists, if not create
    buyer = conn.execute(check_seller, {"id": buyer_id}).first()
    if not buyer:
        print(f"Buyer with ID {buyer_id} not found. Creating...")
        insert_buyer = text("""
            INSERT INTO users (name, email, password, phone) 
            VALUES (:name, :email, :password, :phone)
        """)
        conn.execute(insert_buyer, {
            "name": "Test Buyer",
            "email": f"buyer{buyer_id}@test.com",
            "password": "hashed_password",
            "phone": "0812345678"
        })
        conn.commit()

    # Get a product for this seller
    check_product = text("SELECT id FROM products WHERE seller_id = :seller_id LIMIT 1")
    product = conn.execute(check_product, {"seller_id": seller_id}).first()
    if not product:
        print(f"No products found for seller {seller_id}. Creating test product...")
        insert_product = text("""
            INSERT INTO products (seller_id, name, description, category, attributes, status)
            VALUES (:seller_id, :name, :description, :category, :attributes, :status)
        """)
        conn.execute(insert_product, {
            "seller_id": seller_id,
            "name": "Test Product for Orders",
            "description": "A test product to create orders with",
            "category": "Clothing",
            "attributes": "{}",
            "status": "published"
        })
        conn.commit()
        product = conn.execute(check_product, {"seller_id": seller_id}).first()

    product_id = product[0]

    # Get a variant or create one
    check_variant = text("SELECT id FROM product_variants WHERE product_id = :product_id LIMIT 1")
    variant = conn.execute(check_variant, {"product_id": product_id}).first()
    if not variant:
        print(f"No variants found for product {product_id}. Creating test variant...")
        insert_variant = text("""
            INSERT INTO product_variants (product_id, sku, price, stock, attributes)
            VALUES (:product_id, :sku, :price, :stock, :attributes)
        """)
        conn.execute(insert_variant, {
            "product_id": product_id,
            "sku": f"TEST-SKU-{product_id}",
            "price": 99900,
            "stock": 100,
            "attributes": '{"size": "M", "color": "Red"}'
        })
        conn.commit()
        variant = conn.execute(check_variant, {"product_id": product_id}).first()

    variant_id = variant[0]

    print(f"\nCreating mock orders for seller {seller_id}...")

    # Order 1: "paid" status (will show in To Ship)
    insert_order = text("""
        INSERT INTO orders (buyer_id, seller_id, total_amount, status, created_at)
        VALUES (:buyer_id, :seller_id, :total_amount, :status, :created_at)
    """)
    conn.execute(insert_order, {
        "buyer_id": buyer_id,
        "seller_id": seller_id,
        "total_amount": 99900,
        "status": "paid",
        "created_at": datetime.now()
    })
    conn.commit()

    order1 = conn.execute(text("SELECT LAST_INSERT_ID()")).scalar()

    # Order 2: "completed" status from today (will contribute to daily revenue)
    conn.execute(insert_order, {
        "buyer_id": buyer_id,
        "seller_id": seller_id,
        "total_amount": 199800,
        "status": "completed",
        "created_at": datetime.now()
    })
    conn.commit()
    order2 = conn.execute(text("SELECT LAST_INSERT_ID()")).scalar()

    # Order 3: "shipped" status from today (will also contribute to daily revenue)
    conn.execute(insert_order, {
        "buyer_id": buyer_id,
        "seller_id": seller_id,
        "total_amount": 149850,
        "status": "shipped",
        "created_at": datetime.now()
    })
    conn.commit()
    order3 = conn.execute(text("SELECT LAST_INSERT_ID()")).scalar()

    # Create order items
    insert_item = text("""
        INSERT INTO order_items (order_id, product_variant_id, quantity, price)
        VALUES (:order_id, :product_variant_id, :quantity, :price)
    """)
    for order_id, qty, price in [(order1, 1, 99900), (order2, 2, 99900), (order3, 1, 149850)]:
        conn.execute(insert_item, {
            "order_id": order_id,
            "product_variant_id": variant_id,
            "quantity": qty,
            "price": price
        })
    conn.commit()

    print(f"✓ Created 3 mock orders:")
    print(f"  - Order {order1}: status='paid' (To Ship)")
    print(f"  - Order {order2}: status='completed' (Revenue)")
    print(f"  - Order {order3}: status='shipped' (Revenue)")
    print(f"\nExpected Dashboard Stats for seller_id={seller_id}:")
    print(f"  - To Ship Count: 1")
    print(f"  - Daily Revenue: ฿{(199800 + 149850):,.0f} = ฿349,650")

print("\nDone!")
