# Restaurant API

A restaurant ordering system built with **FastAPI**, **SQLAlchemy** and **SQLite**, with a simple web interface in plain HTML/CSS/JavaScript.

Customers can browse the menu and place an order. Staff can view all orders and update their status.

## Features

- REST API with full CRUD (GET, POST, PUT, DELETE)
- Menu and orders stored in a database (SQLite via SQLAlchemy)
- Request validation with Pydantic
- Total price calculated on the server from the menu price
- Customer page: menu + order form
- Staff page: list of orders with status buttons (cooking / delivered / cancelled)
- Interactive API docs (Swagger UI) generated automatically

## Tech stack

- Python 3
- FastAPI + Uvicorn
- SQLAlchemy (SQLite)
- Pydantic
- HTML, CSS, vanilla JavaScript (`fetch`)

## Project structure

```
restaurant-api/
├── main.py            # FastAPI app and endpoints
├── database.py        # DB connection and session setup
├── models.py          # SQLAlchemy models (MenuItem, Order)
├── requirements.txt
└── static/
    ├── index.html     # customer page
    ├── orders.html    # staff page
    ├── script.js
    ├── orders.js
    └── style.css
```

## Getting started

```bash
# 1. Clone the repository
git clone https://github.com/rakhat-maksat/restaurant-api.git
cd restaurant-api

# 2. Create and activate a virtual environment (macOS / Linux)
python -m venv venv
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the server
uvicorn main:app --reload
```

The database file `restaurant.db` is created automatically on first run. The menu starts empty, so add dishes via `POST /menu` in the API docs.

Then open:

- Customer page: http://127.0.0.1:8000/static/index.html
- Staff page: http://127.0.0.1:8000/static/orders.html
- API docs: http://127.0.0.1:8000/docs

## API endpoints

| Method | Endpoint                  | Description                |
|--------|---------------------------|----------------------------|
| GET    | `/menu`                   | Get all menu items         |
| POST   | `/menu`                   | Add a menu item            |
| DELETE | `/menu/{item_id}`         | Delete a menu item         |
| POST   | `/orders`                 | Create an order            |
| GET    | `/orders`                 | Get all orders             |
| PUT    | `/orders/{order_id}/status` | Update order status      |
| DELETE | `/orders/{order_id}`      | Delete an order            |

Example request body for `POST /orders`:

```json
{
  "customer_name": "Alex",
  "item_id": 1,
  "quantity": 2
}
```

## Known limitations

This is a learning project. Currently:

- There is no authentication: all endpoints are open
- An order contains a single dish (no multi-item cart)
- Input validation on the frontend is minimal

## Roadmap

- [ ] Input validation (quantity > 0) and XSS-safe rendering
- [ ] Admin protection for management endpoints
- [ ] Migration from SQLite to PostgreSQL
- [ ] Deployment
- [ ] Multi-item orders (cart)
- [ ] User registration, login and roles
