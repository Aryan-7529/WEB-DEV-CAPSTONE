# CartVerse — Multi-Vendor E-Commerce Marketplace

**Web Development 3 – Capstone Project**  
**Student Name:** Aryan Kamal Baghel  
**Roll No:** `2501010016`

---

## Project Folder Structure

```text
WEB DEV CAPSTONE/
├── README.md
├── package.json
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js                     # Express app, security middleware, route mounting
│   │   ├── server.js                  # Entry point: DB connection & HTTP server
│   │   ├── config/
│   │   │   └── db.js                  # Mongoose / MongoDB connection manager
│   │   ├── models/
│   │   │   ├── User.js                # Customer, Seller & Admin schema + bcrypt hooks
│   │   │   ├── Product.js             # Multi-vendor product catalog + text index
│   │   │   ├── Order.js               # Multi-vendor line-item order & status sync
│   │   │   └── Review.js              # Product reviews + automatic rating aggregation
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js      # JWT protect, role authorize, seller approval guard
│   │   │   ├── errorMiddleware.js     # Centralized operational & Mongoose/Zod error handler
│   │   │   └── validateMiddleware.js  # Zod schema request body validation
│   │   ├── validators/
│   │   │   └── schemas.js             # Zod validation schemas for all endpoints
│   │   ├── controllers/
│   │   │   ├── userController.js
│   │   │   ├── productController.js
│   │   │   ├── orderController.js
│   │   │   ├── sellerController.js
│   │   │   └── adminController.js
│   │   ├── routes/
│   │   │   ├── userRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   ├── sellerRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── seed/
│   │   │   └── seedData.js            # Demo dataset seeder (users, stores, products, orders)
│   │   └── utils/
│   │       ├── AppError.js
│   │       ├── asyncHandler.js
│   │       └── generateToken.js
│   └── tests/
│       └── api.test.js                # End-to-end API & RBAC integration test suite
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                    # Client-side router & role-protected routes
        ├── main.jsx
        ├── index.css                  # Tailwind CSS v4 styles
        ├── api/
        │   └── client.js              # Axios instance with JWT interceptor & INR formatter
        ├── context/
        │   ├── AuthContext.jsx        # Persistent authentication state
        │   └── CartContext.jsx        # Persistent shopping cart & shipping calculation
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ProductCard.jsx
        │   ├── ProtectedRoute.jsx
        │   └── StatusBadge.jsx
        └── pages/
            ├── HomePage.jsx
            ├── ProductDetailPage.jsx
            ├── CartPage.jsx
            ├── CheckoutPage.jsx
            ├── OrdersPage.jsx
            ├── ProfilePage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── SellerDashboardPage.jsx
            └── AdminDashboardPage.jsx
```

---

## A. Problem Statement

### The Problem
Independent creators, local retailers, and niche brands often struggle to launch and operate digital storefronts because building an e-commerce site from scratch requires payment workflows, inventory tracking, customer authentication, order fulfillment tracking, and search infrastructure. Conversely, shoppers have to browse fragmented websites to buy electronics, home goods, apparel, and books, leading to inconsistent checkout experiences and poor order visibility.

### Target Users & Real-World Use Case
CartVerse serves three core user groups in a unified online marketplace:
1. **Customers (Shoppers):** Individuals looking to browse curated products across multiple independent stores in one cart, compare verified ratings, pay via UPI/Card/COD, and track item-level shipping updates.
2. **Sellers (Independent Vendors):** Small businesses and independent brands seeking a ready-to-use vendor portal to list products, monitor low-stock alerts, and fulfill their portion of multi-vendor orders independently.
3. **Platform Administrators:** Marketplace operators responsible for vetting and approving seller stores before they go live, suspending abusive accounts, moderating product listings, and overseeing platform Gross Merchandise Value (GMV).

### Why This Application Is Needed
Traditional single-vendor e-commerce templates do not model multi-vendor ownership, seller onboarding approval gates, or split line-item fulfillment inside a single customer checkout. **CartVerse** solves this gap by implementing true role-based access control (RBAC), vendor-scoped inventory and order fulfillment, server-side pricing/stock validation, and real-time review aggregation.

---

## B. Solution & Technology Stack

### Proposed Solution
**CartVerse** is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) multi-vendor marketplace platform featuring:
- **Unified Storefront:** Keyword search, category filtering, price/rating sorting, pagination, discount calculation, and verified customer reviews.
- **Persistent Multi-Vendor Cart & Checkout:** Customers can combine products from different sellers in one cart with automatic free-shipping threshold calculation (`₹999+`), server-side stock verification, and atomic inventory deduction.
- **Vendor Fulfillment Workflow:** Each order tracks `itemStatus` per vendor (`Pending` → `Confirmed` → `Shipped` → `Delivered`), automatically synchronizing the aggregate order status.
- **Seller Onboarding & Admin Governance:** Newly registered sellers require explicit Admin approval before publishing products, protecting marketplace quality.

### Implemented Features & Functionalities
- **Authentication & Security:** JWT stateless authentication, `bcryptjs` password hashing, Helmet security headers, CORS configuration, and auth rate-limiting.
- **Schema Validation & Error Handling:** Zod request validation middleware + centralized Mongoose error normalization (`ValidationError`, `CastError`, duplicate keys).
- **Customer Capabilities:** Register/login, update profile & saved address, browse/search/filter products, submit ratings & reviews, add to cart, checkout, track orders, and cancel `Pending` orders (automatically restoring stock).
- **Seller Capabilities:** Store registration, KPI dashboard (revenue, units sold, pending fulfillments, low-stock alerts), full Product CRUD, and order item fulfillment updates.
- **Admin Capabilities:** Platform analytics (GMV, user breakdown, pending approvals), seller approval/revocation, user suspension/activation, platform order overrides, and catalog moderation.

### Technology Stack & How Each Technology Solves the Problem

| Layer | Technology / Library | Role in CartVerse |
|---|---|---|
| **Frontend UI** | **React 19** + **React Router v7** | Builds modular SPA views and role-protected routes (`/seller`, `/admin`, `/checkout`, `/orders`). |
| **Styling** | **Tailwind CSS v4** + **Lucide React** | Rapid responsive layout, accessible form controls, and crisp vector iconography. |
| **Build Tool** | **Vite 6** | Fast HMR development server, API proxy (`/api` → `:5001`), and optimized production bundling. |
| **HTTP Client** | **Axios** | Centralized API client with automatic `Authorization: Bearer <token>` request interception. |
| **Backend API** | **Node.js** + **Express 4** | RESTful layered architecture (`routes` → `middleware` → `controllers` → `models`). |
| **Database & ODM** | **MongoDB** + **Mongoose 8** | Flexible document schemas for embedded addresses, multi-vendor order items, text search indexes, and aggregation pipelines for product ratings. |
| **Validation & Auth** | **Zod**, **JSON Web Tokens (`jsonwebtoken`)**, **`bcryptjs`** | Strict input validation, tamper-proof role claims, and salted password hashing. |
| **Security Middleware** | **Helmet**, **CORS**, **Express Rate Limit**, **Morgan** | Hardens HTTP headers, controls cross-origin access, throttles brute-force auth requests, and logs requests. |
| **Testing** | **Node Test Runner (`node:test`)**, **Supertest**, **MongoDB Memory Server** | Automated isolated API integration tests covering auth, RBAC, order stock deduction, cancellation, and reviews. |

---

## C. How to Run the Application

### 1. Prerequisites
- **Node.js** `v18+` (developed and verified on `v24.14.1`)
- **npm** `v9+`
- **MongoDB Atlas** cluster URI (or local MongoDB instance). *Note: An optional `USE_IN_MEMORY_DB=true` mode is also included for instant local evaluation without external database setup.*
- **Git**

### 2. Clone the Repository
```bash
git clone <your-github-repository-url>
cd "WEB DEV CAPSTONE"
```

### 3. Install Dependencies
Install dependencies for both the backend and frontend:
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 4. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env`:
```env
PORT=5001
NODE_ENV=development

# MongoDB Atlas Connection String (recommended for production/persistence)
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cartverse?retryWrites=true&w=majority

# Set to true to run with an ephemeral in-memory MongoDB instance (auto-seeds demo data)
USE_IN_MEMORY_DB=false

JWT_SECRET=replace_with_a_strong_random_secret_key_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` from `frontend/.env.example`:
```bash
cp frontend/.env.example frontend/.env
```
Contents of `frontend/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```

### 5. Database Setup & Seeding
When using **MongoDB Atlas** (`USE_IN_MEMORY_DB=false`), run the seed script once to populate sample users, approved/pending seller stores, 18 products across 6 categories, reviews, and a sample multi-vendor order:
```bash
npm run seed
```
*(If `USE_IN_MEMORY_DB=true` is set in `backend/.env`, the backend automatically seeds the demo dataset on startup.)*

#### Seeded Demo Accounts (Password for all: `Password@123`)
| Actor Role | Email | Notes |
|---|---|---|
| **Admin** | `admin@cartverse.in` | Full platform governance access |
| **Seller (Approved)** | `seller.tech@cartverse.in` | Store: *NovaTech Electronics* |
| **Seller (Approved)** | `seller.living@cartverse.in` | Store: *Artisan Studio & Co.* |
| **Seller (Pending)** | `seller.pending@cartverse.in` | Store: *Peak Athletics* (awaiting Admin approval) |
| **Customer** | `customer@cartverse.in` | Pre-filled shipping address & sample order |

### 6. Run the Application Locally

Open two terminal windows (or use the root scripts):

**Terminal 1 — Start Backend API:**
```bash
npm run dev:backend
```

**Terminal 2 — Start Frontend App:**
```bash
npm run dev:frontend
```

### 7. Application Access URLs
- **Frontend Web App:** `http://localhost:5173`
- **Backend REST API Base URL:** `http://localhost:5001/api`
- **API Health Check:** `http://localhost:5001/api/health`

### 8. Run Automated Backend Integration Tests
```bash
npm test --prefix backend
```

---

## D. Actors / User Roles

| Actor | Description | Responsibilities & Permissions |
|---|---|---|
| **Public / Guest** | Unauthenticated visitor | Browse published marketplace products, search/filter/sort catalog, view product details and reviews, register as a Customer or Seller, and log in. |
| **Customer** | Registered shopper (`role: "customer"`) | All public permissions plus: manage personal profile & shipping address, maintain a cart, place multi-vendor orders, view personal order history, cancel `Pending` orders (restoring stock), and post product reviews. |
| **Seller (Vendor)** | Independent store owner (`role: "seller"`) | Register with store details (requires Admin approval to publish), view seller KPI dashboard (revenue, units sold, low-stock alerts), create/update/delete **own** products, view orders containing **own** products, and update item-level fulfillment status (`Pending` → `Confirmed` → `Shipped` → `Delivered`). |
| **Admin** | Platform administrator (`role: "admin"`) | View platform-wide analytics (GMV, user counts, pending seller count), approve or revoke Seller accounts, activate or suspend user accounts, inspect all platform orders, override order/payment statuses, and delete any violating product listing. |

---

## E. Actor-Wise API Documentation

> **Authentication Header:** Protected endpoints require `Authorization: Bearer <jwt_token>`.  
> **Standard Response Envelope:** Every response follows `{ "success": boolean, "message": string, "data"?: any, "errors"?: array }`.

---

### 1. Shared / Public & Profile Endpoints

| Method | Endpoint | Purpose | Auth / Role |
|---|---|---|---|
| `GET` | `/api/health` | Check API server and MongoDB connection health | Public |
| `POST` | `/api/users/register` | Register a new Customer or Seller account | Public |
| `POST` | `/api/users/login` | Authenticate user and receive JWT | Public |
| `GET` | `/api/users/profile` | View authenticated user's profile | Authenticated (Any Actor) |
| `PUT` | `/api/users/profile` | Update authenticated user's profile, address, or store info | Authenticated (Any Actor) |
| `GET` | `/api/products` | Browse, search, filter, sort, and paginate published products | Public |
| `GET` | `/api/products/:id` | View single product details and customer reviews | Public |

#### Example: `POST /api/users/register`
- **Request Body:**
```json
{
  "name": "Ananya Verma",
  "email": "ananya@example.com",
  "password": "Password@123",
  "role": "seller",
  "phone": "+91 9900112233",
  "storeName": "Horizon Gadgets",
  "storeDescription": "Smart desk accessories and audio gear"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Seller account registered. Store is pending Admin approval.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "67c1a9f0e4b01a2345678901",
      "name": "Ananya Verma",
      "email": "ananya@example.com",
      "role": "seller",
      "sellerProfile": {
        "storeName": "Horizon Gadgets",
        "storeDescription": "Smart desk accessories and audio gear",
        "gstNumber": "",
        "isApproved": false
      },
      "isActive": true
    }
  }
}
```

#### Example: `POST /api/users/login`
- **Request Body:**
```json
{
  "email": "customer@cartverse.in",
  "password": "Password@123"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "67c1a9f0e4b01a2345678902",
      "name": "Ananya Verma",
      "email": "customer@cartverse.in",
      "role": "customer",
      "isActive": true
    }
  }
}
```

#### Example: `GET /api/products?category=Electronics&sort=price_asc&page=1&limit=8`
- **Query Parameters:** `q` (keyword), `category`, `minPrice`, `maxPrice`, `sellerId`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`), `page`, `limit`.
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": {
    "products": [
      {
        "_id": "67c1aa10e4b01a2345678910",
        "name": "AeroPods Pro ANC Wireless Earbuds",
        "price": 4999,
        "category": "Electronics",
        "stock": 28,
        "ratingsAverage": 4.5,
        "ratingsCount": 2
      }
    ],
    "pagination": {
      "total": 3,
      "page": 1,
      "limit": 8,
      "pages": 1
    }
  }
}
```

#### Example: `PUT /api/users/profile`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "phone": "+91 9876543210",
  "address": {
    "street": "42 Indiranagar 12th Main",
    "city": "Bengaluru",
    "state": "Karnataka",
    "postalCode": "560038",
    "country": "India"
  }
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "data": {
    "id": "67c1a9f0e4b01a2345678902",
    "name": "Ananya Verma",
    "email": "customer@cartverse.in",
    "role": "customer",
    "phone": "+91 9876543210",
    "address": {
      "street": "42 Indiranagar 12th Main",
      "city": "Bengaluru",
      "state": "Karnataka",
      "postalCode": "560038",
      "country": "India"
    },
    "isActive": true
  }
}
```

---

### 2. Actor: Customer

| Method | Endpoint | Purpose | Auth / Role |
|---|---|---|---|
| `POST` | `/api/orders` | Place a multi-vendor order and deduct stock | Bearer JWT (`customer`) |
| `GET` | `/api/orders/my-orders` | View personal order history | Bearer JWT (`customer`) |
| `GET` | `/api/orders/:id` | View detailed breakdown of an order | Bearer JWT (`customer` owner, participating `seller`, or `admin`) |
| `PATCH` | `/api/orders/:id/cancel` | Cancel a `Pending` order and restore product stock | Bearer JWT (`customer` owner) |
| `POST` | `/api/products/:id/reviews` | Submit or update a rating & review on a product | Bearer JWT (`customer`) |

#### Example: `POST /api/orders`
- **Headers:** `Authorization: Bearer <customer_token>`
- **Request Body:**
```json
{
  "items": [
    {
      "productId": "67c1aa10e4b01a2345678910",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "fullName": "Ananya Verma",
    "street": "42 Indiranagar 12th Main",
    "city": "Bengaluru",
    "state": "Karnataka",
    "postalCode": "560038",
    "country": "India",
    "phone": "9900112233"
  },
  "paymentMethod": "UPI"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": {
    "_id": "67c1ab20e4b01a2345678950",
    "orderNumber": "ORD-1002",
    "subtotal": 9998,
    "shippingFee": 0,
    "totalAmount": 9998,
    "paymentMethod": "UPI",
    "paymentStatus": "Paid",
    "status": "Pending",
    "items": [
      {
        "product": "67c1aa10e4b01a2345678910",
        "name": "AeroPods Pro ANC Wireless Earbuds",
        "price": 4999,
        "quantity": 2,
        "itemStatus": "Pending"
      }
    ]
  }
}
```

#### Example: `POST /api/products/:id/reviews`
- **Headers:** `Authorization: Bearer <customer_token>`
- **Request Body:**
```json
{
  "rating": 5,
  "comment": "Crystal clear ANC and super comfortable for long sessions."
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Review submitted successfully.",
  "data": {
    "_id": "67c1ab88e4b01a2345678960",
    "product": "67c1aa10e4b01a2345678910",
    "rating": 5,
    "comment": "Crystal clear ANC and super comfortable for long sessions.",
    "customer": {
      "_id": "67c1a9f0e4b01a2345678902",
      "name": "Ananya Verma"
    }
  }
}
```

#### Example: `PATCH /api/orders/:id/cancel`
- **Headers:** `Authorization: Bearer <customer_token>`
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Order cancelled and inventory restored.",
  "data": {
    "_id": "67c1ab20e4b01a2345678950",
    "orderNumber": "ORD-1002",
    "status": "Cancelled",
    "paymentStatus": "Refunded"
  }
}
```

---

### 3. Actor: Seller (Vendor)

| Method | Endpoint | Purpose | Auth / Role |
|---|---|---|---|
| `GET` | `/api/seller/dashboard` | Retrieve seller revenue, units sold, pending orders, and low-stock alerts | Bearer JWT (`seller`) |
| `GET` | `/api/seller/products` | List all products owned by the authenticated seller | Bearer JWT (`seller`) |
| `POST` | `/api/products` | Create a new product listing | Bearer JWT (`seller` approved or `admin`) |
| `PUT` | `/api/products/:id` | Update an existing product owned by the seller | Bearer JWT (`seller` owner & approved, or `admin`) |
| `DELETE` | `/api/products/:id` | Delete a product owned by the seller | Bearer JWT (`seller` owner or `admin`) |
| `GET` | `/api/seller/orders` | List orders scoped to items belonging to this seller | Bearer JWT (`seller`) |
| `PATCH` | `/api/seller/orders/:orderId/items/:itemId` | Update fulfillment status of a seller's line item | Bearer JWT (`seller` item owner) |

#### Example: `POST /api/products`
- **Headers:** `Authorization: Bearer <approved_seller_token>`
- **Request Body:**
```json
{
  "name": "KeyCraft 75% Mechanical Keyboard",
  "description": "Hot-swappable wireless mechanical keyboard with tactile switches and aluminum frame.",
  "price": 6499,
  "compareAtPrice": 7999,
  "category": "Electronics",
  "stock": 15,
  "imageUrl": "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": {
    "_id": "67c1ac10e4b01a2345678970",
    "name": "KeyCraft 75% Mechanical Keyboard",
    "slug": "keycraft-75-mechanical-keyboard-abc123",
    "price": 6499,
    "category": "Electronics",
    "stock": 15,
    "isPublished": true
  }
}
```

#### Example: `PATCH /api/seller/orders/:orderId/items/:itemId`
- **Headers:** `Authorization: Bearer <seller_token>`
- **Request Body:**
```json
{
  "itemStatus": "Shipped"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Item status updated to Shipped.",
  "data": {
    "_id": "67c1ab20e4b01a2345678950",
    "orderNumber": "ORD-1002",
    "status": "Shipped"
  }
}
```

#### Example: `GET /api/seller/dashboard`
- **Headers:** `Authorization: Bearer <seller_token>`
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Seller dashboard metrics retrieved successfully.",
  "data": {
    "isApproved": true,
    "storeName": "NovaTech Electronics",
    "stats": {
      "totalProducts": 5,
      "totalOrders": 2,
      "totalUnitsSold": 3,
      "pendingFulfillments": 1,
      "totalRevenue": 14997,
      "lowStockCount": 2
    },
    "lowStockProducts": []
  }
}
```

---

### 4. Actor: Admin

| Method | Endpoint | Purpose | Auth / Role |
|---|---|---|---|
| `GET` | `/api/admin/stats` | View platform-wide GMV, user counts, and pending seller approvals | Bearer JWT (`admin`) |
| `GET` | `/api/admin/users` | List all registered users (supports `?role=customer\|seller\|admin`) | Bearer JWT (`admin`) |
| `PATCH` | `/api/admin/users/:id/status` | Activate or suspend any non-admin user account | Bearer JWT (`admin`) |
| `PATCH` | `/api/admin/sellers/:id/approve` | Approve or revoke a Seller store's publishing privileges | Bearer JWT (`admin`) |
| `GET` | `/api/admin/orders` | List all orders across the entire marketplace | Bearer JWT (`admin`) |
| `PATCH` | `/api/admin/orders/:id/status` | Override overall order status and/or payment status | Bearer JWT (`admin`) |
| `DELETE` | `/api/admin/products/:id` | Remove any policy-violating product from the catalog | Bearer JWT (`admin`) |

#### Example: `PATCH /api/admin/sellers/:id/approve`
- **Headers:** `Authorization: Bearer <admin_token>`
- **Request Body:**
```json
{
  "isApproved": true
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Seller approved successfully.",
  "data": {
    "id": "67c1a9f0e4b01a2345678905",
    "name": "Vikram Patel",
    "role": "seller",
    "sellerProfile": {
      "storeName": "Peak Athletics",
      "isApproved": true
    },
    "isActive": true
  }
}
```

#### Example: `PATCH /api/admin/users/:id/status`
- **Headers:** `Authorization: Bearer <admin_token>`
- **Request Body:**
```json
{
  "isActive": false
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "User account suspended successfully.",
  "data": {
    "id": "67c1a9f0e4b01a2345678902",
    "name": "Ananya Verma",
    "email": "customer@cartverse.in",
    "role": "customer",
    "isActive": false
  }
}
```

#### Example: `PATCH /api/admin/orders/:id/status`
- **Headers:** `Authorization: Bearer <admin_token>`
- **Request Body:**
```json
{
  "status": "Delivered",
  "paymentStatus": "Paid"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Order status updated by Admin.",
  "data": {
    "_id": "67c1ab20e4b01a2345678950",
    "orderNumber": "ORD-1002",
    "status": "Delivered",
    "paymentStatus": "Paid"
  }
}
```

---

## License

Developed by **Aryan Kamal Baghel** (Roll No: `2501010016`) as part of the **Web Development 3 Capstone Project**.
