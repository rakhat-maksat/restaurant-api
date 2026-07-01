from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

menu = [
    {"id": 1, "name": "Margherita Pizza", "price": 8.99, "description": "Classic pizza with tomato sauce, mozzarella cheese, and fresh basil."},
    {"id": 2, "name": "Caesar Salad", "price": 6.99, "description": "Fresh salad with Caesar dressing and croutons."},
    {"id": 3, "name": "Burger", "price": 9.99, "description": "Juicy beef burger with lettuce, tomato, and special sauce."},
    {"id": 4, "name": "Pasta Carbonara", "price": 11.99, "description": "Creamy pasta with eggs, cheese, pancetta, and black pepper."},
]

class Order(BaseModel):
    customer_name: str
    item_id: int
    quantity: int

@app.get("/")
def root():
    return {'message': 'Restaurant API is running!'}

@app.get("/menu")
def get_menu():
    return menu

@app.post("/orders")
def create_order(order: Order):
    item = next((item for item in menu if item["id"] == order.item_id), None)
    
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found in the menu.")
    
    total_price = item["price"] * order.quantity

    print(f"New order from {order.customer_name}: {item['name']} x{order.quantity} = {total_price}")

    return {
        "status": "success",
        "customer_name": order.customer_name,
        "item": item["name"],
        "quantity": order.quantity,
        "total_price": total_price
    }