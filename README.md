# InvManager — Inventory & Order Management System

A full-stack production-ready application built with **React**, **FastAPI**, **PostgreSQL**, and **Docker**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, react-hot-toast |
| Backend | Python 3.11, FastAPI, SQLAlchemy ORM |
| Database | PostgreSQL 15 |
| Containerization | Docker + Docker Compose |
| Frontend Deploy | Vercel / Netlify |
| Backend Deploy | Render / Railway |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── database/db.py       # DB engine + session
│   │   ├── models/models.py     # SQLAlchemy ORM models
│   │   ├── schemas/schemas.py   # Pydantic request/response schemas
│   │   └── routers/
│   │       ├── products.py      # CRUD for products
│   │       ├── customers.py     # CRUD for customers
│   │       ├── orders.py        # Order creation + stock deduction
│   │       └── dashboard.py     # Summary stats
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── App.js               # Router + layout
│   │   ├── index.js
│   │   ├── index.css            # Global styles
│   │   ├── services/api.js      # Axios API calls
│   │   └── pages/
│   │       ├── Dashboard.js
│   │       ├── Products.js
│   │       ├── Customers.js
│   │       └── Orders.js
│   ├── public/index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
├── .gitignore
├── render.yaml
└── vercel.json
```

---

## Quick Start (Docker Compose)

### 1. Clone and configure environment

```bash
git clone <your-repo-url>
cd inventory-system

# Copy and edit environment variables
cp .env.example .env
```

Edit `.env`:
```env
POSTGRES_USER=inventory_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=inventory_db
REACT_APP_API_URL=http://localhost:8000
```

### 2. Build and run all services

```bash
docker-compose up --build
```

This starts:
- **Frontend** → http://localhost:3000
- **Backend API** → http://localhost:8000
- **API Docs** → http://localhost:8000/docs
- **PostgreSQL** → localhost:5432

### 3. Stop services

```bash
docker-compose down

# To also remove the database volume:
docker-compose down -v
```

---

## Local Development (Without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set env variable
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
```

---

## API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products |
| POST | `/products` | Create product |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List all customers |
| POST | `/customers` | Create customer |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | List all orders |
| POST | `/orders` | Create order (auto-deducts stock) |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Summary stats + low stock alerts |

Interactive API docs: `http://localhost:8000/docs`

---

## Business Logic

- **Unique SKU** — duplicate SKUs are rejected with HTTP 400
- **Unique email** — duplicate customer emails are rejected
- **No negative quantities** — validated at schema and model level
- **Stock check on order** — orders fail if any item lacks sufficient inventory
- **Auto stock deduction** — placing an order reduces product quantities automatically
- **Auto total calculation** — `total_amount = sum(unit_price × qty)` computed by backend
- **Stock restoration on cancel** — deleting an order adds quantities back to inventory

---

## Deployment

### Backend → Render (Free Tier)

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set **Root Directory** to `backend`
5. **Build Command:** `pip install -r requirements.txt`
6. **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
7. Add a **PostgreSQL** database from Render dashboard
8. Set env variable: `DATABASE_URL` → use the Internal Database URL from Render

Or use the included `render.yaml` for Blueprint deployment.

### Backend → Railway (Alternative)

```bash
npm install -g @railway/cli
railway login
railway init
railway add postgresql
railway up
```

Set env: `DATABASE_URL` from Railway's PostgreSQL plugin.

### Frontend → Vercel

```bash
npm install -g vercel
cd frontend
vercel
```

Set environment variable in Vercel dashboard:
```
REACT_APP_API_URL=https://your-backend.onrender.com
```

### Frontend → Netlify (Alternative)

```bash
cd frontend
npm run build
# Drag and drop the `build/` folder to netlify.com/drop
```

Or connect GitHub repo on Netlify and set:
- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `frontend/build`
- **Environment variable:** `REACT_APP_API_URL=https://your-backend-url`

---

## Docker Hub — Push Backend Image

```bash
# Build
docker build -t your-dockerhub-username/inventory-backend:latest ./backend

# Login
docker login

# Push
docker push your-dockerhub-username/inventory-backend:latest
```

---

## Submission Checklist

- [ ] GitHub repository with all code
- [ ] Docker Hub image: `docker pull your-username/inventory-backend`
- [ ] Live frontend URL (Vercel/Netlify)
- [ ] Live backend API URL (Render/Railway)
- [ ] All API endpoints functional
- [ ] Frontend connected to deployed backend
