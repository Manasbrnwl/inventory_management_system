from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models
from ..schemas.order import OrderCreate, OrderResponse, OrderItemResponse

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_data: OrderCreate, db: Session = Depends(get_db)):
    """
    Create an order. Validates customer, product presence, and inventory stock.
    Calculates total amount and deducts inventory inside a transaction.
    """
    customer = db.query(models.Customer).filter(models.Customer.id == order_data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {order_data.customer_id} not found."
        )

    new_order = models.Order(
        customer_id=order_data.customer_id,
        total_amount=0.0
    )
    db.add(new_order)
    db.flush() 

    total_amount = 0.0
    order_items_to_add = []

    item_quantities = {}
    for item in order_data.items:
        item_quantities[item.product_id] = item_quantities.get(item.product_id, 0) + item.quantity

    for product_id, quantity in item_quantities.items():
        product = db.query(models.Product).filter(models.Product.id == product_id).with_for_update().first()
        if not product:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {product_id} not found."
            )

        if product.quantity < quantity:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product '{product.name}' (SKU: {product.sku}). Available: {product.quantity}, Requested: {quantity}."
            )

        product.quantity -= quantity
        db.add(product)

        item_price = product.price
        total_amount += item_price * quantity

        order_item = models.OrderItem(
            order_id=new_order.id,
            product_id=product_id,
            quantity=quantity,
            price=item_price
        )
        order_items_to_add.append(order_item)

    new_order.total_amount = total_amount
    db.add_all(order_items_to_add)

    try:
        db.commit()
        db.refresh(new_order)
        
        response_items = []
        for db_item in new_order.items:
            prod_name = db.query(models.Product.name).filter(models.Product.id == db_item.product_id).scalar()
            item_resp = OrderItemResponse.model_validate(db_item)
            item_resp.product_name = prod_name
            response_items.append(item_resp)
            
        resp = OrderResponse.model_validate(new_order)
        resp.items = response_items
        resp.customer = customer
        return resp
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create order: {str(e)}"
        )

@router.get("/", response_model=List[OrderResponse])
def get_orders(db: Session = Depends(get_db)):
    """
    Retrieve all orders.
    """
    orders = db.query(models.Order).order_by(models.Order.id.desc()).all()
    response_orders = []
    
    for order in orders:
        response_items = []
        for item in order.items:
            prod_name = db.query(models.Product.name).filter(models.Product.id == item.product_id).scalar()
            item_resp = OrderItemResponse.model_validate(item)
            item_resp.product_name = prod_name
            response_items.append(item_resp)
            
        order_resp = OrderResponse.model_validate(order)
        order_resp.items = response_items
        response_orders.append(order_resp)
        
    return response_orders

@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """
    Retrieve specific order by ID.
    """
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )
        
    response_items = []
    for item in order.items:
        prod_name = db.query(models.Product.name).filter(models.Product.id == item.product_id).scalar()
        item_resp = OrderItemResponse.model_validate(item)
        item_resp.product_name = prod_name
        response_items.append(item_resp)
        
    order_resp = OrderResponse.model_validate(order)
    order_resp.items = response_items
    return order_resp

@router.delete("/{order_id}", status_code=status.HTTP_200_OK)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    """
    Cancel/delete an order and restore the deducted stock to products.
    """
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )

    for item in order.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).with_for_update().first()
        if product:
            product.quantity += item.quantity
            db.add(product)

    db.delete(order)
    try:
        db.commit()
        return {"detail": f"Order with ID {order_id} has been cancelled/deleted successfully, and stock has been restored."}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to cancel order: {str(e)}"
        )
