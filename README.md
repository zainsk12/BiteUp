# 🍽️ BiteUp — Proper Server Edition

A full-stack food delivery platform with location-based restaurant discovery, complete ordering system, and a dedicated restaurant owner portal.

---

## 🚀 Quick Start

### 1. Server

```bash
cd server
npm install
# Set up .env (already included with defaults)
npm run seed        # Seeds all 16 restaurants + menus + owner accounts
npm run dev         # Starts on http://localhost:5000
```

### 2. Client

```bash
cd client
npm install
npm run dev         # Starts on http://localhost:5173
```

---

## 🔐 Demo Credentials

### Customer
Register a new account at `/signup`

### Restaurant Owners (seeded)
| Restaurant | Email | Password |
|---|---|---|
| Mughal Darbar | mughal-darbar@biteup.demo | Owner@1234 |
| SM Imperial | sm-imperial@biteup.demo | Owner@1234 |
| Kimling | kimling@biteup.demo | Owner@1234 |
| Naturals Ice Cream | naturals-ice-cream@biteup.demo | Owner@1234 |
| Third Wave Coffee | third-wave-coffee@biteup.demo | Owner@1234 |
| *(all 16 restaurants follow the same pattern)* | | |

Owner login at: `/owner/login`

---

## 🏗️ Architecture

```
BiteUp/
├── server/
│   ├── config/db.js              # MongoDB connection
│   ├── middleware/auth.js         # JWT middleware (customer + owner)
│   ├── models/
│   │   ├── User.js               # Customer accounts + saved addresses
│   │   ├── Owner.js              # Restaurant owner accounts
│   │   ├── Restaurant.js         # With GeoJSON 2dsphere index
│   │   ├── MenuItem.js           # DB-backed menu items
│   │   └── Order.js              # Full order lifecycle
│   ├── routes/
│   │   ├── auth.js               # Customer auth + address CRUD
│   │   ├── ownerAuth.js          # Owner auth + restaurant update
│   │   ├── restaurants.js        # Geo-based discovery API
│   │   ├── orders.js             # Customer + owner order routes
│   │   └── ownerMenu.js          # Menu CRUD for owners
│   ├── server.js                 # Express entry point
│   └── seed.js                   # Seeds all data
│
└── client/
    └── src/
        ├── services/api.js        # Centralised Axios API layer
        ├── context/
        │   ├── AuthContext.jsx    # Customer + owner sessions
        │   ├── CartContext.jsx    # Restaurant-aware cart
        │   └── LocationContext.jsx # GPS + city selection
        ├── pages/
        │   ├── Home.jsx           # Geo-driven restaurant listing
        │   ├── Menu.jsx           # Live DB menu with add-to-cart
        │   ├── Cart.jsx           # DB address management + order placement
        │   ├── Orders.jsx         # Real-time order tracking
        │   ├── Profile.jsx        # User profile + address management
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   └── owner/
        │       ├── OwnerLogin.jsx      # Login + register restaurant
        │       ├── OwnerDashboard.jsx  # Live orders + stats (auto-refresh)
        │       ├── OwnerOrders.jsx     # Full order history + status management
        │       ├── OwnerMenu.jsx       # Add/edit/delete menu items
        │       └── OwnerSettings.jsx   # Restaurant profile + GPS update
        └── components/
            ├── Navbar.jsx         # Dual navbar (customer/owner) + location picker
            └── RestaurantCard.jsx
```

---

## 📍 Location System

**How it works:**

1. User clicks "Detect my location" → Browser GPS → coordinates sent to `/api/restaurants?lat=X&lng=Y&radius=60`
2. MongoDB `$near` query with `2dsphere` index returns restaurants sorted by distance within 60km
3. If no GPS → user selects a city → city string passed to `/api/restaurants?city=Nashik`
4. Location persists to user profile (DB) if logged in, or `sessionStorage` if not
5. Restaurant owners can update their GPS coordinates from Settings → immediately affects discovery

**Supported cities (seeded):** Nashik, Pune, Mumbai, Bangalore

---

## 🍕 Features

### Customer
- 📍 GPS-based or city-based restaurant discovery
- 🔍 Search by name, cuisine, or dish
- 🛒 Cart with cross-restaurant protection (warns before clearing)
- 📦 Real-time order tracking with status timeline
- 🏠 Multiple saved delivery addresses (DB-backed)
- 👤 Profile management

### Restaurant Owner
- 📊 Live dashboard with order stats + today's revenue
- 🔴 Live order feed (auto-refreshes every 30s)
- 📋 Full order history with filters by status
- ✏️ Menu CRUD — add/edit/delete items, toggle availability
- 🏪 Restaurant settings — delivery time, min order, discount, GPS
- 🔐 Separate owner authentication with restaurant registration

---

## 🌐 API Reference

### Public
- `GET /api/restaurants?lat=X&lng=Y&radius=60` — geo-based listing
- `GET /api/restaurants?city=Nashik` — city-based listing
- `GET /api/restaurants/:id` — restaurant detail
- `GET /api/restaurants/:id/menu` — menu by category

### Customer (requires Bearer token)
- `POST /api/orders` — place order
- `GET /api/orders/mine` — order history
- `POST /api/auth/address` — add address
- `DELETE /api/auth/address/:id` — remove address
- `PUT /api/auth/me` — update profile

### Owner (requires Owner Bearer token)
- `GET /api/orders/restaurant/all` — all restaurant orders
- `GET /api/orders/restaurant/stats` — dashboard stats
- `PATCH /api/orders/restaurant/:id/status` — update order status
- `GET /api/owner/menu` — get menu
- `POST /api/owner/menu` — add item
- `PUT /api/owner/menu/:id` — update item
- `DELETE /api/owner/menu/:id` — delete item
- `PATCH /api/owner/menu/:id/toggle` — toggle availability
- `PUT /api/owner/restaurant` — update restaurant settings
