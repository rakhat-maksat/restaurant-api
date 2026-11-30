from sqlalchemy import Column, Integer, String, Float
from database import Base

class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    price = Column(Float)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String)
    item_id = Column(Integer, index=True)
    item_name = Column(String)
    quantity = Column(Integer)
    total_price = Column(Float)
    status = Column(String, default="pending")
