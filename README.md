# ShopStack — Full-Stack E-commerce

A full-stack e-commerce application:
- React + Vite frontend
- Node.js + Express REST API
- MySQL database
- bcrypt password hashing
- JWT access tokens
- Rotating refresh tokens stored as SHA-256 hashes in MySQL and delivered in HttpOnly cookies
- Role-based authorization (`admin`, `manager`, `customer`)

## Requirements
- Node.js 20+
- MySQL 8+
- npm

## 1. Database
Create the database and tables:

```bash
mysql -u root -p < database/schema.sql
```

The schema creates `shopstack` and its tables. Configure a MySQL user with permissions on this database, then update `backend/.env`.

## 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed:admin
npm run dev
```

API base URL: `http://localhost:5000/api`

The seed command creates the initial admin account using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`. Change the example password before running it.

## 3. Frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Default workflow
1. Register a customer account from the UI.
2. Log in.
3. Browse products, add them to cart, and place an order.
4. Use the seeded admin account to access product and order management.

## Roles
- `customer`: browse products, manage own cart in the browser, place orders, see own orders.
- `manager`: customer permissions plus create/update products and manage all orders.
- `admin`: all permissions, including product deletion and user listing.

Public registration always creates a `customer`; never accept a role from the registration request.


## Main API
| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Refresh cookie |
| POST | `/api/auth/logout` | Public/current cookie |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin, manager |
| PUT/PATCH | `/api/products/:id` | Admin, manager |
| DELETE | `/api/products/:id` | Admin |
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/my-orders` | Authenticated |
| GET | `/api/orders` | Admin, manager |
| PATCH | `/api/orders/:id/status` | Admin, manager |
| GET | `/api/users` | Admin |

## Main Page
![alt text](image.png)