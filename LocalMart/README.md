# LocalMart — Shop Local • Grow Local

A scalable multi-vendor local marketplace monorepo with a strict separation between the **frontend** application and the **backend** API scaffold.

## Repository Structure

- **`frontend/`** — React + TypeScript + Vite web application containing all customer-facing pages, seller dashboard, admin dashboard, UI components, styles, static assets, mock data, and client-side state.
- **`backend/`** — Clean backend scaffold reserved for future server-side development (API routes, controllers, models, database configuration, authentication, middleware, services, validators, uploads, and tests).
- **`docs/`** — Project documentation, architecture notes, API contracts, and design guidelines.

## Quick Start (Frontend)

```bash
cd frontend
npm install
npm run dev
```

## Architecture Principles

1. **Strict Separation**: Keep all UI, client state, and browser assets inside `frontend/`, and all server-side logic inside `backend/`.
2. **Independent Dependencies**: `frontend/package.json` and `backend/package.json` manage their own dependencies independently.
3. **Role-Based Organization**: UI components and pages are grouped by user role (`common`, `customer`, `seller`, `admin`).
