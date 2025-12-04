from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas

router = APIRouter(
    prefix="/api/orders",
    tags=["orders"]
)

@router.post("", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order: schemas.OrderCreate, db: Session = Depends(database.get_db)):
    # Verify buyer and seller exist
    buyer = db.query(models.User).filter(models.User.id == order.buyer_id).first()
    seller = db.query(models.User).filter(models.User.id == order.seller_id).first()
    if not buyer or not seller:
        raise HTTPException(status_code=404, detail="Buyer or Seller not found")

    # Calculate total amount and verify items
    total_amount = 0
    order_items_data = []
    
    for item in order.items:
        variant = db.query(models.ProductVariant).filter(models.ProductVariant.id == item.product_variant_id).first()
        if not variant:
            raise HTTPException(status_code=404, detail=f"Variant {item.product_variant_id} not found")
        
        # Verify variant belongs to seller (via product)
        product = db.query(models.Product).filter(models.Product.id == variant.product_id).first()
        if product.seller_id != order.seller_id:
             raise HTTPException(status_code=400, detail=f"Variant {item.product_variant_id} does not belong to seller {order.seller_id}")

        item_total = variant.price * item.quantity
        total_amount += item_total
        order_items_data.append({
            "variant_id": variant.id,
            "quantity": item.quantity,
            "price": variant.price
        })

    # Create Order
    db_order = models.Order(
        buyer_id=order.buyer_id,
        seller_id=order.seller_id,
        total_amount=total_amount,
        status="unpaid"
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    # Create Order Items
    for item_data in order_items_data:
        db_item = models.OrderItem(
            order_id=db_order.id,
            product_variant_id=item_data["variant_id"],
            quantity=item_data["quantity"],
            price=item_data["price"]
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_order)
    return db_order

@router.get("", response_model=List[schemas.OrderResponse])
def list_orders(seller_id: int, db: Session = Depends(database.get_db)):
    orders = db.query(models.Order).filter(models.Order.seller_id == seller_id).order_by(models.Order.created_at.desc()).all()
    return orders

@router.post("/{order_id}/pay")
def pay_order(order_id: int, db: Session = Depends(database.get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.status != "unpaid":
        raise HTTPException(status_code=400, detail="Order is already paid or cancelled")

    # Deduct stock with concurrency check
    # We iterate over items and try to deduct stock. 
    # If any fails, we should ideally rollback. 
    # Since we are in a single request, if we raise exception, FastAPI/SQLAlchemy should rollback the transaction if we haven't committed.
    
    for item in order.items:
        # Atomic update: decrement stock only if stock >= quantity
        result = db.query(models.ProductVariant).filter(
            models.ProductVariant.id == item.product_variant_id,
            models.ProductVariant.stock >= item.quantity
        ).update(
            {"stock": models.ProductVariant.stock - item.quantity},
            synchronize_session=False
        )
        
        if result == 0:
            # Stock insufficient or variant not found
            # Rollback is automatic if we raise exception before commit? 
            # We need to manually rollback if we already did some updates in this session?
            # Actually, `db` session is transaction. If we don't commit, nothing is saved.
            db.rollback() 
            raise HTTPException(status_code=400, detail=f"Insufficient stock for variant {item.product_variant_id}")

    order.status = "paid"
    db.commit()
    db.refresh(order)
    return {"message": "Order paid successfully", "status": order.status}

@router.post("/{order_id}/ship")
def ship_order(order_id: int, seller_id: int, db: Session = Depends(database.get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if order.seller_id != seller_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    if order.status != "paid":
         raise HTTPException(status_code=400, detail="Order must be paid before shipping")

    order.status = "shipped"
    db.commit()
    return {"message": "Order marked as shipped", "status": order.status}

@router.post("/{order_id}/receive")
def receive_order(order_id: int, buyer_id: int, db: Session = Depends(database.get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if order.buyer_id != buyer_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    if order.status != "shipped":
         raise HTTPException(status_code=400, detail="Order must be shipped before receiving")

    order.status = "completed"
    db.commit()
    return {"message": "Order completed", "status": order.status}

@router.post("/{order_id}/cancel")
def cancel_order(order_id: int, db: Session = Depends(database.get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.status == "completed" or order.status == "shipped":
        raise HTTPException(status_code=400, detail="Cannot cancel shipped or completed order")

    # If order was paid, we need to restore stock
    if order.status == "paid":
        for item in order.items:
            db.query(models.ProductVariant).filter(
                models.ProductVariant.id == item.product_variant_id
            ).update(
                {"stock": models.ProductVariant.stock + item.quantity},
                synchronize_session=False
            )

    order.status = "cancelled"
    db.commit()
    return {"message": "Order cancelled", "status": order.status}
