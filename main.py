import os
import secrets
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from fastapi.responses import RedirectResponse

from database import engine, SessionLocal, Base
import models

# создаёт таблицы в базе, если их ещё нет
Base.metadata.create_all(bind=engine)

app = FastAPI()

# подключаем папку static — всё, что в ней лежит, будет доступно по /static/...
app.mount("/static", StaticFiles(directory="static"), name="static")

# --- зависимость: открывает сессию с базой на время запроса, потом закрывает ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

ADMIN_KEY = os.environ.get("ADMIN_KEY")

def require_admin(x_admin_key: str = Header(default="")):
    if not ADMIN_KEY or not secrets.compare_digest(
        ADMIN_KEY.encode(), x_admin_key.encode()
    ):
        raise HTTPException(status_code=401, detail="Invalid or missing admin key")

# --- схемы для входящих данных (что присылает клиент) ---
class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=1)
    item_id: int
    quantity: int = Field(gt=0)

class OrderStatusUpdate(BaseModel):
    status: str

class MenuItemCreate(BaseModel):
    name: str
    price: float
    description: str


@app.get("/")
def root():
    return RedirectResponse(url="/static/index.html")


@app.get("/health")
def health():
    return {"status": "ok"}


# --- MENU ---

@app.get("/menu")
def get_menu(db: Session = Depends(get_db)):
    return db.query(models.MenuItem).all()


@app.post("/menu", dependencies=[Depends(require_admin)])
def add_menu_item(item: MenuItemCreate, db: Session = Depends(get_db)):
    new_item = models.MenuItem(
        name=item.name,
        price=item.price,
        description=item.description
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@app.delete("/menu/{item_id}", dependencies=[Depends(require_admin)])
def delete_menu_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(models.MenuItem).filter(models.MenuItem.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Menu item not found.")

    db.delete(item)
    db.commit()
    return {"status": "success", "message": f"Menu item #{item_id} deleted."}


# --- ORDERS ---

@app.post("/orders")
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    item = db.query(models.MenuItem).filter(models.MenuItem.id == order.item_id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found in the menu.")

    total_price = item.price * order.quantity

    new_order = models.Order(
        customer_name=order.customer_name,
        item_id=item.id,
        item_name=item.name,
        quantity=order.quantity,
        total_price=total_price,
        status="pending"
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    print(f"New order #{new_order.id} from {new_order.customer_name}: {new_order.item_name} x{new_order.quantity} = {new_order.total_price}")

    return new_order


@app.get("/orders", dependencies=[Depends(require_admin)])
def get_orders(db: Session = Depends(get_db)):
    return db.query(models.Order).all()


@app.put("/orders/{order_id}/status", dependencies=[Depends(require_admin)])
def update_order_status(order_id: int, update: OrderStatusUpdate, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")

    order.status = update.status
    db.commit()
    db.refresh(order)
    return order


@app.delete("/orders/{order_id}", dependencies=[Depends(require_admin)])
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")

    db.delete(order)
    db.commit()
    return {"status": "success", "message": f"Order #{order_id} deleted successfully."}
