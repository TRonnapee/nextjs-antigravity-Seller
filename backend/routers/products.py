from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import database, models, schemas

router = APIRouter(
    prefix="/api/products",
    tags=["products"]
)

@router.post("", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    # Verify seller exists
    seller = db.query(models.User).filter(models.User.id == product.seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    # Create Product
    db_product = models.Product(
        seller_id=product.seller_id,
        name=product.name,
        description=product.description,
        category=product.category,
        attributes=product.attributes,
        status=product.status
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)

    # Create Variants
    for variant in product.variants:
        db_variant = models.ProductVariant(
            product_id=db_product.id,
            sku=variant.sku,
            price=variant.price,
            stock=variant.stock,
            attributes=variant.attributes,
            image_url=variant.image_url
        )
        db.add(db_variant)
    
    # Create Images
    for image in product.images:
        db_image = models.ProductImage(
            product_id=db_product.id,
            url=image.url,
            is_primary=image.is_primary
        )
        db.add(db_image)

    db.commit()
    db.refresh(db_product)
    return db_product

@router.get("", response_model=List[schemas.ProductResponse])
def list_products(
    seller_id: Optional[int] = None, 
    category: Optional[str] = None, 
    status: Optional[str] = None,
    db: Session = Depends(database.get_db)
):
    query = db.query(models.Product)
    
    if seller_id:
        query = query.filter(models.Product.seller_id == seller_id)
    if category:
        query = query.filter(models.Product.category == category)
    if status:
        query = query.filter(models.Product.status == status)
        
    return query.all()

@router.get("/{product_id}", response_model=schemas.ProductResponse)
def get_product(product_id: int, db: Session = Depends(database.get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=schemas.ProductResponse)
def update_product(product_id: int, product_update: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    # Note: This is a simplified update that replaces variants/images. 
    # In a real app, you might want more granular updates.
    
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if db_product.seller_id != product_update.seller_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this product")

    # Update fields
    db_product.name = product_update.name
    db_product.description = product_update.description
    db_product.category = product_update.category
    db_product.attributes = product_update.attributes
    db_product.status = product_update.status
    
    # Delete existing variants and images (Simplification for MVP)
    # Ideally we should update existing ones to preserve IDs if needed, but for now replace is easier.
    db.query(models.ProductVariant).filter(models.ProductVariant.product_id == product_id).delete()
    db.query(models.ProductImage).filter(models.ProductImage.product_id == product_id).delete()
    
    # Re-create Variants
    for variant in product_update.variants:
        db_variant = models.ProductVariant(
            product_id=db_product.id,
            sku=variant.sku,
            price=variant.price,
            stock=variant.stock,
            attributes=variant.attributes,
            image_url=variant.image_url
        )
        db.add(db_variant)
        
    # Re-create Images
    for image in product_update.images:
        db_image = models.ProductImage(
            product_id=db_product.id,
            url=image.url,
            is_primary=image.is_primary
        )
        db.add(db_image)
        
    db.commit()
    db.refresh(db_product)
    return db_product

@router.delete("/{product_id}")
def delete_product(product_id: int, seller_id: Optional[int] = None, db: Session = Depends(database.get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if seller_id and db_product.seller_id != seller_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this product")
        
    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted successfully"}
