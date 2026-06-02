# Production-Ready Inventory & Order Management System

A full-stack, responsive Inventory & Order Management dashboard built with **FastAPI** (Python), **React.js** (JavaScript), **PostgreSQL**, and orchestrated using **Docker Compose**. Database records are mapped using **SQLAlchemy ORM** with transaction safety constraints.

## Features

- **Dashboard**: High-level KPI indicators showing total counts of Products, Customers, and Orders, along with a real-time reactive Low Stock Alert panel (threshold &le; 5 units).
- **Product Management**: Complete CRUD operations to register new items, edit, filter, or delete products. Automatically prevents deleting products associated with existing invoices.
- **Customer Profiles**: Log client details (name, email, phone number) with regex email validations.
- **Transaction-Safe Order Desk**: Create sales invoices containing multiple product line items.
- **Automated Business Rules**:
  - SKU codes and Customer Emails must be globally unique.
  - Product quantities cannot fall below zero.
  - Prevents placing orders if items have insufficient inventory stock.
  - Automatically calculates receipt totals and deducts stock inside atomic database transactions.
  - Cancelling/deleting an order automatically restores stock to the warehouse.
  - Deleting a customer cascades and deletes all associated orders, restoring the inventory.

---

## Technology Stack

- **Backend**: Python 3.12, FastAPI, SQLAlchemy, Uvicorn
- **Frontend**: React (JavaScript), Vite, Axios, Lucide Icons, Vanilla CSS Design System
- **Database**: PostgreSQL 16
- **Containerization**: Docker, Docker Compose, Nginx (for serving React static builds)

---

## Project Structure

```
Assessment_Ethara_ai/
├── backend/
│   ├── app/
│   │   ├── database.py        # SQLAlchemy connections
│   │   ├── models.py          # Database ORM classes
│   │   ├── schemas/           # Pydantic validation schemas
│   │   └── routers/           # FastAPI controller endpoints
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/        # UI tabs (Dashboard, Products, Orders, etc)
│   │   ├── services/          # API Client calls
│   │   └── App.jsx
│   ├── Dockerfile
│   └── nginx.conf             # Production proxy server configuration
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

### Running with Docker Compose

1. **Verify Environment Configuration**:
   The root directory contains a `.env` file created automatically from `.env.example`.
   ```env
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=changeme
   POSTGRES_DB=inventory_db
   DATABASE_URL=postgresql://postgres:changeme@db:5432/inventory_db
   ALLOWED_ORIGINS=http://localhost:3000
   VITE_API_URL=http://localhost:8000
   ```

2. **Start the Multi-Container Application**:
   Run the following command in the root folder:
   ```bash
   docker compose up --build
   ```

3. **Access the Services**:
   - **React Frontend**: [http://localhost:3000](http://localhost:3000)
   - **FastAPI API Swagger Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **FastAPI Core Endpoint**: [http://localhost:8000](http://localhost:8000)
   - **PostgreSQL Database**: Port `5432`

4. **Shutdown the Containers**:
   ```bash
   docker compose down -v
   ```
   *(Note: The `-v` flag deletes the containers but retains the persistent named volume `postgres_data` unless specified).*

---

## API Documentation

### Products (`/api/v1/products`)
- `POST /` — Create a new product. Returns `409` on SKU conflict.
- `GET /` — List all products.
- `GET /{id}` — Fetch specific product details.
- `PUT /{id}` — Update details.
- `DELETE /{id}` — Delete product (fails if referenced by orders).

### Customers (`/api/v1/customers`)
- `POST /` — Register a customer. Returns `409` on email conflict.
- `GET /` — List all customers.
- `GET /{id}` — Get customer details.
- `DELETE /{id}` — Remove customer (deletes their orders, restores stock).

### Orders (`/api/v1/orders`)
- `POST /` — Create order (performs inventory check & auto-total calculation).
- `GET /` — List all orders.
- `GET /{id}` — View invoice details and items.
- `DELETE /{id}` — Cancel/delete order (restores stock back to inventory).

### Dashboard (`/api/v1/dashboard`)
- `GET /summary` — Retrieve KPI metrics & low stock warnings.

---

## Deployed Online

To deploy this full-stack system online for free:

### 1. Database (PostgreSQL)
- Spin up a free PostgreSQL instance on **Supabase**, **Render**, or **Neon**.
- Copy the Connection String (URI).

### 2. Backend (FastAPI)
- Deploy the `backend` folder to **Render** or **Railway** as a Web Service.
- Set the following environment variables on the platform:
  - `DATABASE_URL`: Your production connection string.
  - `ALLOWED_ORIGINS`: Your frontend URL (e.g. `https://my-app.vercel.app`).
- Deploy from the Dockerfile automatically.

### 3. Frontend (React)
- Deploy the `frontend` folder to **Vercel** or **Netlify**.
- Set the build environment variable:
  - `VITE_API_URL`: Your deployed backend URL (e.g. `https://my-api.onrender.com`).
