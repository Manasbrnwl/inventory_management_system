from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import List, Optional
from .customer import CustomerResponse

class OrderItemCreate(BaseModel):
    product_id: int = Field(..., description="ID of the product being ordered")
    quantity: int = Field(..., gt=0, description="Quantity of the product ordered")

class OrderCreate(BaseModel):
    customer_id: int = Field(..., description="ID of the customer placing the order")
    items: List[OrderItemCreate] = Field(..., min_length=1, description="List of items in the order")

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: Optional[str] = None  # Helper to populated product name in router
    quantity: int
    price: float

    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    customer: Optional[CustomerResponse] = None
    total_amount: float
    created_at: datetime
    items: List[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)
