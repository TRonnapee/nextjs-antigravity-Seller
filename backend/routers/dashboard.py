from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, datetime
from .. import database, models

router = APIRouter(
    prefix="/api/dashboard",
    tags=["dashboard"]
)

@router.get("/stats")
def get_dashboard_stats(seller_id: int, db: Session = Depends(database.get_db)):
    # To Ship Count (Orders with status 'paid')
    to_ship_count = db.query(models.Order).filter(
        models.Order.seller_id == seller_id,
        models.Order.status == "paid"
    ).count()

    # Sold Out Count (Variants with stock 0)
    # We need to join with Product to filter by seller_id
    sold_out_count = db.query(models.ProductVariant).join(models.Product).filter(
        models.Product.seller_id == seller_id,
        models.ProductVariant.stock == 0
    ).count()

    # Daily Revenue
    # Sum of total_amount for orders created today that are paid/shipped/completed
    today = date.today()
    revenue_query = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.seller_id == seller_id,
        func.date(models.Order.created_at) == today,
        models.Order.status.in_(["paid", "shipped", "completed"])
    )
    daily_revenue = revenue_query.scalar() or 0

    return {
        "to_ship_count": to_ship_count,
        "sold_out_count": sold_out_count,
        "daily_revenue": daily_revenue
    }
