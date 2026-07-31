from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()

menu = [
    {"id": 1, "name": "Margherita Pizza", "price": 8.99, "description": "Classic pizza with tomato sauce, mozzarella cheese, and fresh basil."},
    {"id": 2, "name": "Caesar Salad", "price": 6.99, "description": "Fresh salad with Caesar dressing and croutons."},
    {"id": 3, "name": "Burger", "price": 9.99, "description": "Juicy beef burger with lettuce, tomato, and special sauce."},
    {"id": 4, "name": "Pasta Carbonara", "price": 11.99, "description": "Creamy pasta with eggs, cheese, pancetta, and black pepper."},
]

# memory storage for orders (for a while)
orders = []
next_order_id = 1

class Order(BaseModel):
    customer_name: str
    item_id: int
    quantity: int

class OrderStatusUpdate(BaseModel):
    status: str

@app.get("/")
def root():
    return {'message': 'Restaurant API is running!'}

@app.get("/menu")
def get_menu():
    return menu

@app.post("/orders")
def create_order(order: Order):
    global next_order_id
    
    item = next((item for item in menu if item["id"] == order.item_id), None)
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found in the menu.")
    
    total_price = item["price"] * order.quantity

    new_order = {
        "id": next_order_id,
        "customer_name": order.customer_name,
        "item_id": order.item_id,
        "item_name": item["name"],
        "quantity": order.quantity,
        "total_price": total_price,
        "status": "pending"
    }
    orders.append(new_order)
    next_order_id += 1

    print(f"New order #{new_order['id']} from {new_order['customer_name']}: {new_order['item_name']} x{new_order['quantity']} = {new_order['total_price']}")

    return new_order

@app.get("/orders")
def get_orders():
    return orders

@app.put("/orders/{order_id}/status")
def update_order_status(order_id: int, update: OrderStatusUpdate):
    order = next((order for order in orders if order["id"] == order_id), None)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")
    
    order["status"] = update.status
    return order

@app.delete("/orders/{order_id}")
def delete_order(order_id: int):
    order = next((order for order in orders if order["id"] == order_id), None)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")
    
    orders.remove(order)
    return {"status": "success", "message": f"Order #{order_id} deleted successfully."} 