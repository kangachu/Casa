# CASA — Find a place to call home

CASA is a rental discovery platform designed to make finding a vacant rental easier. Instead of walking from estate to estate asking whether a house is available, people can browse listings, compare monthly rent, and review practical property details before contacting a landlord.

The project is being developed as an individual capstone aligned with **United Nations Sustainable Development Goal 11: Sustainable Cities and Communities**.

> **Project status:** Local development prototype. Deployment, production configuration, and some planned features are still outstanding. Example and demonstration listings must not be treated as verified vacancies.

## 1. The problem

Finding a rental can involve travelling between neighbourhoods, asking around, and repeatedly visiting properties that may already be occupied or outside a person's budget. This can waste time and transport money, especially when someone is unfamiliar with an area.

CASA aims to make the initial search easier by bringing rental information into one searchable platform.

## 2. Project objectives

- Make it easier to discover rental vacancies in different towns and estates.
- Help renters compare properties by monthly rent and important features.
- Display practical information such as bedrooms, security, amenities, and distance to town where supplied.
- Give landlords a way to register and publish rental listings.
- Give landlords access to their own listings and protected listing-management operations.
- Support more informed rental decisions by making property information easier to compare.

## 3. Current features

### Rental discovery
- Browse rental listings.
- Filter listings by town and estate.
- Filter using a rent range.
- Filter by property characteristics supported by the interface.
- Open a listing to see its details.
- View rent, bedrooms, security, amenities, and distance to town when supplied.
- Use the favourite control in the interface.

### Landlord accounts
- Register an account.
- Log in using an email address and password.
- Passwords are hashed before storage.
- Authentication uses JSON Web Tokens (JWT).
- Authenticated landlords can submit rental listings.
- Listing-management API operations are protected by authentication and ownership checks.

### Landlord dashboard
The project includes a landlord dashboard route intended to bring a landlord's listings together. The backend provides an authenticated endpoint for retrieving the current landlord's listings. Verify all dashboard workflows before describing them as complete.

### Informational pages
- `/` — Home page
- `/explore` — Rental discovery
- `/listing/:id` — Listing details
- `/how-it-works` — How CASA works
- `/about` — About the project
- `/dashboard` — Landlord dashboard

## 4. Rental information

| Field | Description |
|---|---|
| Title | Short property title |
| Description | Further information about the rental |
| Town | Town where the property is located |
| Estate | Estate or neighbourhood |
| Address | Optional more specific address |
| Property type | For example, apartment or house |
| Bedrooms | Number of bedrooms |
| Monthly rent | Monthly price in Kenyan shillings (KES) |
| Distance to town | Optional distance supplied for the listing |
| Security | Security features supplied by the landlord |
| Amenities | Available facilities supplied by the landlord |
| Image URL | Optional image URL |
| Contact name | Landlord or contact person's name |
| Contact phone | Contact telephone number |
| Availability | Whether the listing is marked available |

Security and amenities are supplied by the person publishing the property. CASA should not imply that these details have been independently inspected or verified.

## 5. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Frontend language | TypeScript |
| Frontend build tool | Vite |
| Frontend routing | React Router |
| Icons | Lucide React |
| Backend | NestJS |
| Backend language | TypeScript |
| API style | REST |
| Database | PostgreSQL |
| Database toolkit | Prisma ORM |
| Request validation | class-validator and class-transformer |
| Authentication | Passport, JWT, and bcrypt |
| Backend tests | Vitest and Supertest |

The frontend and backend are separate applications in the same repository. The frontend communicates with the backend through HTTP requests.

## 6. Repository structure

```text
Casa/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── auth/
│   │   ├── listings/
│   │   ├── prisma/
│   │   └── main.ts
│   ├── test/
│   └── package.json
├── client/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   └── SYSTEM_DESIGN.md
├── screenshots/
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
└── README.md
```

Generated dependency and build folders are intentionally omitted.

## 7. Requirements

Install the following before running the project:

- Node.js and npm
- PostgreSQL
- Git

The project was developed and tested locally with Node.js 26.13.0 and npm 11.20.0. Other compatible versions may work, but have not necessarily been tested.

## 8. Local setup

### Step 1: Clone the repository

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd Casa
```

Replace the placeholder with the actual repository URL.

### Step 2: Configure PostgreSQL

Create a PostgreSQL database for the project, for example `casa`. Ensure the PostgreSQL user in your connection string has permission to connect to the database and use its schema.

### Step 3: Configure the backend environment

Create `api/.env`:

```env
DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@localhost:5432/casa?schema=public"
JWT_SECRET="REPLACE_WITH_A_LONG_RANDOM_SECRET"
CLIENT_URL="http://localhost:5173"
PORT=3000
```

Replace the database username and password with your own PostgreSQL credentials. Generate a strong, private JWT secret. Do not commit `.env` files or share their contents.

### Step 4: Install backend dependencies

```bash
cd api
npm install
```

### Step 5: Prepare the database

```bash
npx prisma generate
npx prisma migrate deploy
```

`migrate deploy` applies migrations already present in the repository. It does not create a new migration for schema changes.

### Step 6: Start the backend

```bash
npm run start:dev
```

The backend should be available at `http://localhost:3000`. The API uses the `/api` global prefix.

### Step 7: Install frontend dependencies

Open a second terminal:

```bash
cd ~/Desktop/Casa/client
npm install
```

### Step 8: Start the frontend

```bash
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`. Keep both development servers running while using the local application.

## 9. API endpoints

The backend uses the `/api` prefix.

### Authentication

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a landlord account | Public |
| POST | `/api/auth/login` | Log in | Public |

### Rental listings

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/listings` | Retrieve rental listings and supported filters | Public |
| GET | `/api/listings/mine` | Retrieve the authenticated landlord's listings | Required |
| GET | `/api/listings/:id` | Retrieve one listing | Public |
| POST | `/api/listings` | Publish a listing | Required |
| PATCH | `/api/listings/:id` | Update a listing | Required; owner only |
| DELETE | `/api/listings/:id` | Delete a listing | Required; owner only |

Protected endpoints expect a bearer token in the `Authorization` header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The backend validates incoming DTOs and rejects unexpected properties through its global validation pipe.

## 10. Testing

Run backend unit tests:

```bash
cd ~/Desktop/Casa/api
npm test
```

Run backend end-to-end tests:

```bash
npm run test:e2e
```

Build the backend:

```bash
npm run build
```

Build the frontend:

```bash
cd ~/Desktop/Casa/client
npm run build
```

The implemented backend tests cover listing-service behaviour and API access rules, including public listing retrieval, filtering, authentication requirements, and ownership checks.

The E2E tests use a mocked Prisma service. They exercise the NestJS HTTP application but are not a substitute for testing against a separately configured production database.

## 11. Security and data integrity

Current safeguards include:

- Password hashing with bcrypt.
- JWT-based authentication.
- Protected landlord listing operations.
- Ownership checks before updating or deleting a listing.
- DTO validation for incoming requests.
- CORS configuration using the configured frontend origin.
- Environment-based database and JWT configuration.
- Environment files excluded from Git.

Before production use, further work should include HTTPS, production secrets management, rate limiting, safer session/token handling, and a review of personal information displayed in listings.

## 12. Current limitations and future improvements

These are potential improvements, not claims that the features are already implemented:

- Interactive map and location-based rental discovery.
- Automatic distance calculations.
- Image upload and image storage.
- Listing verification and moderation.
- More complete landlord dashboard workflows.
- Improved renter and landlord account experiences.
- Notifications for new listings and availability changes.
- Production deployment and monitoring.
- More comprehensive frontend and backend integration tests.

Distance to town is currently information supplied with a listing; it is not an automatically calculated GPS distance.

## 13. Demonstration data

Example properties used during development are demonstration data. They must not be presented as confirmed real-world vacancies.

Before public launch, remove or clearly label test listings and replace demonstration contacts with appropriate, consented contact information.

## 14. Sustainable Development Goal alignment

CASA supports the broad aims of **SDG 11: Sustainable Cities and Communities** by exploring how accessible digital information can make the search for housing more convenient.

The project focuses on improving access to rental information and reducing unnecessary physical searching. It does not claim to solve housing affordability or guarantee access to adequate housing.

## 15. Project documentation

- [System Design](docs/SYSTEM_DESIGN.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Contribution Log](CONTRIBUTIONS.md)

## 16. Project status

CASA is an evolving academic software project. The local prototype includes a React frontend, NestJS API, PostgreSQL persistence through Prisma, landlord authentication, listing operations, and backend tests.

A successful local build or test does not mean the application has been deployed or is ready for unrestricted public use.
