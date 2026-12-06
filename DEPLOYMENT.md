# CASA Deployment Guide

This document describes the preparation required to deploy CASA. It is a deployment guide, not evidence that a live deployment has already taken place.

## 1. Application architecture

CASA contains two separately built applications:

1. `client/` — React and Vite frontend.
2. `api/` — NestJS backend connected to PostgreSQL through Prisma.

A production deployment therefore needs a static frontend hosting service, a backend hosting service capable of running Node.js, a PostgreSQL database, secure environment variables, and correct frontend-to-backend URL configuration.

## 2. Before deployment

Confirm that the following work locally:

```bash
cd ~/Desktop/Casa/api
npm test
npm run test:e2e
npm run build
```

Then build the frontend:

```bash
cd ~/Desktop/Casa/client
npm run build
```

Resolve build and test failures before proceeding.

## 3. Production database

Provision a PostgreSQL database with a dedicated application user. Keep database credentials private. Supply the production connection string to the backend as `DATABASE_URL`.

Apply committed Prisma migrations during deployment:

```bash
cd api
npx prisma migrate deploy
```

Generate Prisma Client as part of the backend build or release process:

```bash
npx prisma generate
```

Do not use development-only migration commands against a live production database without a reviewed migration plan and backup.

## 4. Backend environment variables

Configure these variables in the backend hosting provider:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Production PostgreSQL connection string |
| `JWT_SECRET` | Private secret used to sign and verify JWTs |
| `CLIENT_URL` | Exact deployed frontend origin allowed by CORS |
| `PORT` | Port supplied by the hosting platform, when required |

Use a strong, unique production JWT secret. Never reuse a sample secret or commit real credentials to Git.

The backend currently reads `CLIENT_URL` for its CORS origin and uses port `3000` when `PORT` is not supplied.

## 5. Backend build and start

From the `api/` directory:

```bash
npm install
npx prisma generate
npm run build
```

The production start script is:

```bash
npm run start:prod
```

This starts the compiled NestJS application from `dist/main`.

Configure the hosting platform to use the correct application directory (`api/`) and its supported build and start commands. If the platform installs dependencies automatically, ensure Prisma generation is still included.

The service must listen on the port supplied by the hosting platform.

## 6. Frontend API configuration

The current frontend has an API base URL configured in its source:

```ts
const API = 'http://localhost:3000/api';
```

That address is for local development. It will not work for visitors using a deployed website.

Before deploying the frontend, change the API base URL to the actual HTTPS URL of the deployed backend, including `/api`.

The final value should follow this pattern:

```ts
const API = 'https://YOUR-BACKEND-HOST/api';
```

Replace the placeholder with the real backend URL. Do not deploy the placeholder.

A future improvement would be to move this value into a Vite environment variable, such as `VITE_API_URL`, so deployment configuration does not require editing application source code.

## 7. Frontend build

From `client/`:

```bash
npm install
npm run build
```

Vite generates the production frontend in `client/dist/`. Deploy the contents of this directory using a static hosting service.

Configure the hosting service to serve `index.html` for frontend routes handled by React Router. Without a single-page application fallback, directly opening routes such as `/explore` or `/listing/:id` may return a hosting-provider 404.

## 8. CORS

Set `CLIENT_URL` to the exact public frontend origin. For example:

```env
CLIENT_URL="https://YOUR-FRONTEND-HOST"
```

Do not include a path such as `/explore` in the origin. Use the scheme and host, and include a port only if the deployed frontend requires one.

If the frontend domain changes, update the backend environment configuration and restart or redeploy the backend.

## 9. Database and application checks

After deployment:

1. Confirm that the backend starts without errors.
2. Confirm that the database connection succeeds.
3. Confirm that migrations have been applied.
4. Open the frontend URL.
5. Confirm that rental listings can be retrieved.
6. Test landlord registration and login.
7. Test publishing a listing using an authenticated account.
8. Confirm that a landlord cannot update or delete another landlord's listing.
9. Confirm that frontend routes load when opened directly.
10. Review server logs for errors.

Do not use real personal contact information in test listings without permission.

## 10. Production security checklist

- [ ] Use HTTPS for the frontend and backend.
- [ ] Use a private production database and restricted database credentials.
- [ ] Use a strong production-only JWT secret.
- [ ] Keep `.env` files out of Git.
- [ ] Configure CORS for the real frontend origin.
- [ ] Replace the local frontend API URL.
- [ ] Review authentication and token-storage security.
- [ ] Add rate limiting to authentication endpoints.
- [ ] Review validation and error responses.
- [ ] Back up the production database.
- [ ] Remove test records and demonstration contact details.
- [ ] Clearly explain how rental information is submitted and whether it is verified.
- [ ] Monitor application errors and database availability.

## 11. Deployment record

Complete this section only after an actual deployment.

| Item | Deployment details |
|---|---|
| Frontend URL | To be added after deployment |
| Backend URL | To be added after deployment |
| Database provider | To be added after deployment |
| Deployment date | To be added after deployment |
| Verification result | To be completed after testing |

Do not submit placeholder URLs as live deployment links.
