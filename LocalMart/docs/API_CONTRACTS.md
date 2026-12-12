# LocalMart Future Backend API & Real-Time Contracts

This document defines the future backend integration plan for **LocalMart** without changing the current frontend-only architecture.

## 1. Authentication & Ownership Rules
- `POST /api/auth/login` — Issue HTTP-only session cookie / JWT with `userId` and `role`.
- `POST /api/auth/register` — Create user account with server-side password hashing (Argon2/bcrypt).
- **Server-Side Ownership**: Every query must filter by `req.user.id` (Customer), `req.user.storeId` (Seller), `req.user.restaurantId` (Restaurant), or `req.user.deliveryPartnerId` (Delivery Partner). Never trust frontend-supplied IDs, prices, or commission calculations.

## 2. Core REST Endpoints
- **Products & Inventory**: `GET /api/products`, `POST /api/seller/products`, `PATCH /api/seller/inventory/:id`
- **Orders & Fulfilment**: `POST /api/orders`, `GET /api/orders`, `PATCH /api/orders/:id/status`, `POST /api/orders/:id/verify-otp`
- **Food & Restaurants**: `GET /api/restaurants`, `GET /api/restaurants/:id/menu`, `POST /api/food-orders`
- **Tracking**: `GET /api/shipments/:trackingId`, `POST /api/delivery/tasks/:id/status`
- **Finance & Payouts**: `GET /api/seller/finance/summary`, `GET /api/seller/payouts`
- **Agreements & Audit Trail**: `GET /api/agreements`, `POST /api/agreements/:id/accept` (stores server timestamp, SHA-256 document hash, IP/user-agent, and verified e-signature provider ID).

## 3. Real-Time Events (WebSockets / SSE)
- `order:created`, `order:status_changed`, `inventory:updated`, `notification:created`, `agreement:accepted`.
- Subscriptions must be authenticated and scoped per user/role so one user never receives another user's private events.
