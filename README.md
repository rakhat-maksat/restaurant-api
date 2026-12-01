# Restaurant API

Live demo: https://restaurant-api-three-nu.vercel.app/

> A demo with test data. The staff page is protected by an admin key.

A restaurant ordering system built with **FastAPI**, **SQLAlchemy** and **PostgreSQL**, with a simple web interface in plain HTML/CSS/JavaScript.

Customers can browse the menu and place an order. Staff can view all orders and update their status.

## Features

- REST API with full CRUD (GET, POST, PUT, DELETE)
- Menu and orders stored in PostgreSQL (via SQLAlchemy)
- Request validation with Pydantic
- Total price calculated on the server from the menu price
- Admin endpoints protected by an API key
- XSS-safe rendering of user input on the frontend
- Customer page: menu + order form
- Staff page: list of orders with status buttons (cooking / delivered / cancelled)
- Interactive API docs (Swagger UI) generated automatically
- Deployed on Vercel with a managed Neon database

## Tech stack

- Python 3
- FastAPI + Uvicorn
- SQLAlchemy + PostgreSQL (Neon)
- Pydantic
- HTML, CSS, vanilla JavaScript (`fetch`)
- Hosting: Vercel (app) + Neon (database)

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

# 4. Set environment variables
export DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
export ADMIN_KEY="choose-a-secret-key"

# 5. Run the server
uvicorn main:app --reload
```

You need a PostgreSQL database (a free [Neon](https://neon.com) project works well). Tables are created automatically on first run. The menu starts empty, so add dishes via `POST /menu` (it requires the `X-Admin-Key` header, see below).

Then open:

- Customer page: http://127.0.0.1:8000/
- Staff page: http://127.0.0.1:8000/static/orders.html
- API docs: http://127.0.0.1:8000/docs

## Deployment

The app is deployed on [Vercel](https://vercel.com) and uses a [Neon](https://neon.com) PostgreSQL database.

Set these environment variables in the Vercel project settings:

- `DATABASE_URL`: PostgreSQL connection string (use the pooled connection string for serverless)
- `ADMIN_KEY`: secret key for admin endpoints

## API endpoints

| Method | Endpoint                    | Description                   | Admin key |
|--------|-----------------------------|-------------------------------|-----------|
| GET    | `/`                         | Redirect to the customer page | no        |
| GET    | `/health`                   | Health check                  | no        |
| GET    | `/menu`                     | Get all menu items            | no        |
| POST   | `/menu`                     | Add a menu item               | yes       |
| DELETE | `/menu/{item_id}`           | Delete a menu item            | yes       |
| POST   | `/orders`                   | Create an order               | no        |
| GET    | `/orders`                   | Get all orders                | yes       |
| PUT    | `/orders/{order_id}/status` | Update order status           | yes       |
| DELETE | `/orders/{order_id}`        | Delete an order               | yes       |

Example request body for `POST /orders`:

```json
{
  "customer_name": "Alex",
  "item_id": 1,
  "quantity": 2
}
```

Admin requests need the `X-Admin-Key` header:

```bash
curl http://127.0.0.1:8000/orders -H "X-Admin-Key: your-key"
```

The staff page (`orders.html`) asks for the key when opened.

## Known limitations

This is a learning project. Currently:

- Admin access uses one shared API key (no user accounts or roles)
- `POST /orders` is public, so anyone can create orders (no rate limiting)
- Customers cannot check the status of their own order yet
- An order contains a single dish (no multi-item cart)
- Input validation on the frontend is minimal

## Roadmap

- [x] Input validation (quantity > 0) and XSS-safe rendering
- [x] Admin protection for management endpoints
- [x] Migration from SQLite to PostgreSQL
- [x] Deployment (Vercel + Neon)
- [ ] Customers can track their own order
- [ ] Multi-item orders (cart)
- [ ] User registration, login and roles
