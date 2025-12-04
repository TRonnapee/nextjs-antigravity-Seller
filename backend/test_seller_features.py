import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_seller_features():
    # 1. Create Users
    seller_email = "seller@example.com"
    buyer_email = "buyer@example.com"
    password = "password123"
    
    # Signup Seller
    requests.post(f"{BASE_URL}/auth/signup", json={
        "email": seller_email, "name": "Seller One", "password": password, "phone": "123"
    })
    # Login Seller to get ID
    res = requests.post(f"{BASE_URL}/auth/signin", json={"email": seller_email, "password": password})
    seller_id = res.json()["user"]["id"]
    print(f"Seller ID: {seller_id}")

    # Signup Buyer
    requests.post(f"{BASE_URL}/auth/signup", json={
        "email": buyer_email, "name": "Buyer One", "password": password, "phone": "456"
    })
    # Login Buyer
    res = requests.post(f"{BASE_URL}/auth/signin", json={"email": buyer_email, "password": password})
    buyer_id = res.json()["user"]["id"]
    print(f"Buyer ID: {buyer_id}")

    # 2. Create Product
    product_data = {
        "seller_id": seller_id,
        "name": "T-Shirt",
        "category": "Clothing",
        "attributes": {"Material": "Cotton"},
        "variants": [
            {
                "sku": "TSHIRT-RED-S",
                "price": 1000, # $10.00
                "stock": 10,
                "attributes": {"Color": "Red", "Size": "S"}
            },
            {
                "sku": "TSHIRT-RED-M",
                "price": 1000,
                "stock": 5,
                "attributes": {"Color": "Red", "Size": "M"}
            }
        ]
    }
    res = requests.post(f"{BASE_URL}/products/", json=product_data)
    if res.status_code != 201:
        print("Create Product Failed:", res.text)
        return
    product = res.json()
    print(f"Created Product: {product['id']}")
    variant_id = product["variants"][0]["id"]
    print(f"Variant ID: {variant_id}")

    # 3. Create Order
    order_data = {
        "buyer_id": buyer_id,
        "seller_id": seller_id,
        "items": [
            {"product_variant_id": variant_id, "quantity": 2}
        ]
    }
    res = requests.post(f"{BASE_URL}/orders/", json=order_data)
    if res.status_code != 201:
        print("Create Order Failed:", res.text)
        return
    order = res.json()
    order_id = order["id"]
    print(f"Created Order: {order_id}, Status: {order['status']}")

    # 4. Pay Order (Deduct Stock)
    res = requests.post(f"{BASE_URL}/orders/{order_id}/pay")
    if res.status_code != 200:
        print("Pay Order Failed:", res.text)
        return
    print("Order Paid")

    # Verify Stock Deduction
    res = requests.get(f"{BASE_URL}/products/{product['id']}")
    updated_variant = next(v for v in res.json()["variants"] if v["id"] == variant_id)
    print(f"Updated Stock: {updated_variant['stock']} (Expected: 8)")

    # 5. Dashboard Stats
    res = requests.get(f"{BASE_URL}/dashboard/stats?seller_id={seller_id}")
    stats = res.json()
    print("Dashboard Stats:", stats)
    # Expected: to_ship_count=1, daily_revenue=2000

    # 6. Ship Order
    res = requests.post(f"{BASE_URL}/orders/{order_id}/ship?seller_id={seller_id}")
    print("Order Shipped:", res.json())

    # 7. Complete Order
    res = requests.post(f"{BASE_URL}/orders/{order_id}/receive?buyer_id={buyer_id}")
    print("Order Completed:", res.json())

if __name__ == "__main__":
    test_seller_features()
