# CASA System Design

## 1. Overview

CASA is a web-based rental vacancy discovery platform. It is intended to help renters browse and compare rental properties using information such as location, monthly rent, bedrooms, security features, and amenities.

Landlords can create accounts and submit rental listings. Authenticated listing-management operations are restricted to the owner of the listing.

The system is implemented as a React frontend, a NestJS REST API, and a PostgreSQL database accessed through Prisma.

## 2. Problem statement

Traditional rental searching can require people to visit several estates and ask property owners or agents about vacancies. This process can consume time and transport money, and it can make it difficult to compare options.

CASA provides a central interface where rental information can be browsed and compared before a renter contacts a landlord.

## 3. Goals

1. Provide a searchable collection of rental listings.
2. Allow renters to compare prices and property details.
3. Allow landlords to register and publish listings.
4. Protect landlord listing-management operations.
5. Store rental information persistently in PostgreSQL.
6. Provide a foundation for future location-aware and verification features.

## 4. Users and roles

### Visitor / renter

A visitor can:
- Open the home page.
- Browse available rental listings.
- Search and filter listings using supported fields.
- Open individual listing details.
- Review the rental information supplied for a property.

### Landlord

An authenticated landlord can:
- Register an account.
- Log in.
- Submit a rental listing.
- Retrieve their own listings through the protected API.
- Use protected listing-management operations subject to ownership checks.

The backend, rather than the frontend alone, is responsible for enforcing authentication and listing ownership.

## 5. High-level architecture

```text
+-----------------------------+
|         Web Browser         |
|                             |
|   React + TypeScript + Vite |
|   React Router              |
+--------------+--------------+
               |
               | HTTP / JSON
               | Bearer JWT for
               | protected actions
               v
+-----------------------------+
|         NestJS API          |
|                             |
|   Authentication module     |
|   Listings module            |
|   DTO validation             |
|   JWT guards                 |
|   Ownership checks           |
+--------------+--------------+
               |
               | Prisma ORM
               v
+-----------------------------+
|        PostgreSQL           |
|                             |
|   User                      |
|   RentalListing              |
+-----------------------------+
```

## 6. Frontend design

The frontend is a React application written in TypeScript and built using Vite. React Router provides page navigation.

Current routes include:

| Route | Purpose |
|---|---|
| `/` | Home page |
| `/explore` | Browse and filter rentals |
| `/listing/:id` | View a rental listing |
| `/how-it-works` | Explain the platform |
| `/about` | Project information |
| `/dashboard` | Landlord dashboard |

The interface uses an aubergine, burnt-orange, lilac, and warm-ivory visual palette.

The frontend communicates with the backend through HTTP requests. The current API base URL is configured in the frontend source for local development and must be changed to the deployed backend URL before production deployment.

## 7. Backend design

The backend uses NestJS and exposes a REST API under the `/api` prefix.

### Auth module

Responsible for registration, login, password hashing and verification, JWT creation, and JWT strategy configuration.

### Listings module

Responsible for retrieving listings, filtering listings, retrieving a listing by ID, creating listings, retrieving listings belonging to the authenticated landlord, updating listings, deleting listings, and checking ownership before protected changes.

### Prisma module

Provides the Prisma service used by application services to communicate with PostgreSQL.

## 8. Database design

The database uses PostgreSQL. Prisma defines the application's data model and provides database access.

### User

The user model represents an account that can publish rental listings. It includes account identity and authentication information such as a user ID, full name, email address, hashed password, and related rental listings.

Passwords must not be stored as plain text.

### RentalListing

The rental listing model represents a property advertised for rent. Its fields include:

- Listing ID.
- Title and description.
- Town and estate.
- Optional address.
- Property type.
- Bedroom count.
- Monthly rent.
- Optional distance to town.
- Security information.
- Amenities.
- Optional image URL.
- Contact name and contact phone.
- Availability status.
- Optional owner relationship.
- Creation and update timestamps.

The owner relationship is nullable in the current model, allowing a listing to exist without an associated registered owner. New authenticated landlord submissions should be associated with the authenticated user.

### Relationship

```text
User
 |
 | one user can own many listings
 |
 v
RentalListing
```

The relationship is one-to-many: a user can own multiple rental listings, while each listing has at most one owner.

## 9. API design

All API routes use the `/api` prefix.

### Authentication routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Listing routes

| Method | Route | Access |
|---|---|---|
| GET | `/api/listings` | Public |
| GET | `/api/listings/mine` | Authenticated |
| GET | `/api/listings/:id` | Public |
| POST | `/api/listings` | Authenticated |
| PATCH | `/api/listings/:id` | Authenticated owner |
| DELETE | `/api/listings/:id` | Authenticated owner |

The `/mine` route is defined before the parameterized `/:id` route so that `mine` is handled as the dedicated endpoint.

## 10. Authentication and authorization

The authentication flow is:

```text
Landlord submits registration details
               |
               v
       Backend validates DTO
               |
               v
       Password is hashed
               |
               v
        User is stored
               |
               v
       Landlord logs in
               |
               v
       Password is checked
               |
               v
         JWT is issued
               |
               v
Frontend sends Bearer token
with protected API requests
               |
               v
        JWT guard verifies
               |
               v
       Backend identifies user
               |
               v
       Ownership is checked
               |
               v
      Operation is permitted
```

Registration and login are public routes. Listing creation, retrieval of the current landlord's listings, update, and deletion require authentication as configured by the backend.

For update and delete operations, the backend checks that the listing belongs to the authenticated user. A user must not be able to manage another landlord's listing simply by changing a listing ID in a request.

The current frontend stores its access token in local storage. This is a known security consideration. A production implementation should review token storage, session lifetime, refresh strategy, HTTPS, and protections against cross-site scripting.

## 11. Validation and error handling

The NestJS application uses a global validation pipe configured to transform incoming values where supported, remove properties not included in DTO definitions, and reject requests containing unexpected properties.

DTO classes use validation decorators to check submitted fields.

The listing service also checks whether a listing exists and whether the authenticated user owns it before performing protected changes.

## 12. Rental search and filtering

The public listings endpoint supports filtering using listing information, including town, estate, minimum rent, maximum rent, and other supported property filters.

The frontend presents search controls and sends supported criteria to the backend.

The distance-to-town field is supplied as listing information. The current implementation does not automatically calculate distance using GPS or a mapping service.

## 13. Security considerations

Current security controls include:
- Password hashing with bcrypt.
- JWT authentication.
- Protected routes.
- Listing ownership checks.
- Request DTO validation.
- Environment variables for sensitive configuration.
- CORS configuration.

Further production safeguards should include HTTPS, rate limiting, strong production secrets, secure token/session handling, database backups, monitoring and logging, moderation of user-submitted listings, and clear handling of personal contact information.

## 14. Testing strategy

### Unit testing

The listing service tests use a mocked Prisma service to test application logic independently of a live database. Covered behaviour includes listing creation, retrieving a landlord's listings, missing listing handling, ownership restrictions, and permitted owner operations.

### End-to-end testing

The E2E test application uses the NestJS testing utilities and a mocked Prisma service. Covered API behaviour includes public listing retrieval, filtering by town and maximum rent, rejection of unauthenticated requests to the landlord's listings endpoint, and rejection of unauthenticated listing creation.

These tests exercise the NestJS HTTP application and its routing, guards, and validation setup. They do not constitute a full test against a production database.

## 15. Deployment architecture

The intended deployment separates the frontend and backend:

```text
User's browser
      |
      v
Hosted React frontend
      |
      | HTTPS API requests
      v
Hosted NestJS backend
      |
      | Database connection
      v
Hosted PostgreSQL database
```

The frontend must be configured with the deployed backend URL. The backend must be configured with the production database URL, JWT secret, allowed frontend origin, and hosting port.

The frontend is built into `client/dist`. The backend is compiled into `api/dist`.

Deployment is a planned project milestone until actual live URLs and successful deployment checks are recorded.

## 16. SDG 11 alignment

CASA aligns with the broad aims of United Nations Sustainable Development Goal 11: Sustainable Cities and Communities.

The project explores how digital access to rental information can make the process of discovering and comparing housing options more convenient.

Its intended contribution is improved access to information and reduced unnecessary physical searching. CASA does not claim to guarantee affordable housing, independently verify every property, or solve wider housing shortages.

## 17. Future enhancements

Potential future improvements include:
- Interactive map-based rental discovery.
- Location-aware search.
- Automatic distance estimates.
- Image uploads and managed image storage.
- Listing verification and moderation.
- Availability notifications.
- More complete dashboard editing and management.
- More extensive frontend tests.
- Production monitoring and analytics.
