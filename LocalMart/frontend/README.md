# LocalMart Frontend

React + TypeScript + Vite frontend application for the **LocalMart** multi-vendor marketplace.

## Folder Guide

- `public/images/`, `public/icons/`, `public/assets/` — Static public files served as-is.
- `src/assets/` — Bundled images, logos, and SVG graphics.
- `src/components/` — Reusable UI building blocks (`common/`, `customer/`, `seller/`, `admin/`).
- `src/pages/` — Route-level pages grouped by role (`customer/`, `seller/`, `admin/`).
- `src/layouts/` — Page shells (storefront header/footer, seller/admin dashboard sidebars).
- `src/routes/` — React Router route definitions and role guards.
- `src/hooks/` — Custom React hooks.
- `src/context/` — Global React Context providers (auth, cart, theme, marketplace state).
- `src/services/` — Client-side data adapters or future API client modules.
- `src/utils/` — Pure helper functions (currency formatting, date helpers, validation).
- `src/data/` — Local mock JSON/TS datasets for frontend development.
- `src/styles/` — Global CSS and Tailwind theme configuration.
- `src/types/` — Shared TypeScript interfaces and type definitions.

## Development

```bash
npm install
npm run dev
```
