# LocalMart Backend (Scaffold)

Clean folder scaffold reserved for future **LocalMart** backend and API development. No backend business logic or server endpoints are implemented yet.

## Supported Files & Folders

- `.env` / `.env.example` — Environment variables (`PORT`, `CORS_ORIGIN`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`).
- `package.json` & `tsconfig.json` — Backend dependencies and TypeScript configuration.
- `src/app.ts` — Future server entry point.
- `src/config/env.ts` — Typed environment configuration helper.
- `src/controllers/` — Request handlers for auth, products, stores, orders, and admin actions.
- `src/models/` — Database schemas and models.
- `src/routes/` — API endpoint route definitions.
- `src/middleware/` — Auth verification, role guards, error handling, and upload middleware.
- `src/services/` — Server-side business logic and external integrations.
- `src/utils/` — Backend helper utilities.
- `src/validators/` — Request payload validation schemas.
- `uploads/` — Local file upload storage during development.
- `tests/` — Backend unit and integration tests.
