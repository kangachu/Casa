# CASA Contribution Log

## Project information

**Project:** CASA — Rental Vacancy Discovery Platform

**Project type:** Individual academic capstone project

**Development approach:** Iterative development with source control and incremental testing

**Sustainable Development Goal:** SDG 11 — Sustainable Cities and Communities

## 1. Contribution statement

CASA is being developed as an individual project. The project work includes requirements planning, interface development, backend implementation, database integration, authentication, testing, and documentation.

This document records work completed during development. Update it as additional work is completed and verified.

## 2. Work completed

### Project setup and structure
- Established the CASA project repository.
- Created separate frontend and backend applications.
- Set up the React, TypeScript, and Vite frontend.
- Set up the NestJS and TypeScript backend.
- Added project folders for documentation and screenshots.
- Configured Git ignore rules to exclude dependency folders, build output, logs, and environment files.

### Frontend development
- Built the main CASA interface.
- Established the visual design using aubergine, burnt orange, lilac, and warm ivory.
- Added frontend navigation and page routes.
- Implemented rental browsing and listing detail views.
- Added search and filtering interactions.
- Added a landlord listing form.
- Connected frontend listing submission to the backend API.
- Added registration and login interfaces.
- Connected authentication to protected listing submission.
- Added landlord dashboard routing and interface work.

### Backend development
- Created the NestJS application structure.
- Configured the global `/api` route prefix.
- Configured request validation and CORS.
- Added Prisma integration.
- Connected Prisma to PostgreSQL.
- Created the rental listing data model.
- Implemented listing retrieval and filtering.
- Implemented listing creation.
- Added landlord registration and login.
- Added password hashing.
- Added JWT authentication.
- Protected landlord listing-management endpoints.
- Added ownership checks for update and delete operations.
- Added an endpoint for retrieving the authenticated landlord's listings.

### Testing
- Added unit tests for listing-service behaviour.
- Added end-to-end tests for listing API behaviour.
- Tested public listing retrieval.
- Tested town and rent filtering.
- Tested that protected listing operations reject unauthenticated requests.
- Tested listing ownership behaviour in unit tests.
- Ran backend test commands.
- Ran backend and frontend production builds.

## 3. Verified test status

At the latest recorded verification:

| Check | Result |
|---|---|
| Backend unit tests | Passed — 7 tests |
| Backend E2E tests | Passed — 4 tests |
| Backend build | Ran without a reported error |
| Frontend build | Passed |

These results describe the recorded local test run. Re-run the commands before final submission if code has changed since then.

```bash
cd ~/Desktop/Casa/api
npm test
npm run test:e2e
npm run build
```

```bash
cd ~/Desktop/Casa/client
npm run build
```

## 4. Git development record

The repository has an initial commit on the `main` branch:

```text
774dcc9 — feat: add landlord dashboard endpoint, /dashboard UI, and initial CASA project structure
```

The repository also contained subsequent uncommitted test-file changes at the latest recorded checkpoint. Commit further work in meaningful increments and keep this document aligned with the actual Git history.

Useful commands for reviewing project history:

```bash
git log --oneline --decorate
git status --short
```

## 5. Work still to complete

- Complete and verify all landlord dashboard workflows.
- Verify listing editing and deletion through the user interface.
- Improve frontend automated testing.
- Add listing moderation and verification processes.
- Consider image upload and storage.
- Consider map-based discovery and automatic distance calculations.
- Complete deployment of the frontend and backend.
- Test the deployed application.
- Capture final application screenshots.
- Prepare the final demonstration and presentation.
- Update this contribution log with final work and dates.

## 6. Individual project declaration

This is an individual project. No additional developers or team contributions are claimed in this document.

For academic submission, retain the actual Git history and update the contribution record to reflect work that has genuinely been completed.
