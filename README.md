<div align="center">

# ⭐ StoreRate

**A full-stack, role-based store rating platform**

Users rate stores from 1 to 5 · Store owners track their reputation · Admins manage the whole platform

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![License](https://img.shields.io/badge/license-MIT-green)

### 🔗 [Live demo → storerate-8wq5.onrender.com](https://storerate-8wq5.onrender.com)

Log in with one click using the demo buttons (Admin, Store Owner, User). The free server sleeps when idle, so the first load can take about 50 seconds.

![Admin dashboard](docs/screenshots/admin-dashboard-v2.png)

</div>

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Database design](#database-design)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Design decisions](#design-decisions)
- [Deployment](#deployment)

## Features

**One login, three roles.** After logging in, each role lands on its own home page and can only reach its own routes, on both the frontend and the API.

### 🛡️ System Administrator
- Dashboard with **total users, stores and submitted ratings**, plus users-by-role and the platform average rating
- Add **stores**, **normal users**, **admins** and **store owners** (name, email, password, address, role)
- Store list with **name, email, address, owner and rating**
- User list with **name, email, address and role**, plus the store rating for owners
- **Filter** every list by name, email, address and role, and **sort** every column (asc/desc)
- User details page. For store owners it also shows their store and its **rating**

### 🛍️ Normal User
- **Sign up** and log in
- Browse all stores and **search by name and address**
- See each store's **overall rating**, **your submitted rating**, and **submit or modify** a rating (1–5) with an interactive star picker
- Change password

### 🏪 Store Owner
- Dashboard with the store's **average rating**, total ratings and a 1–5★ **breakdown**
- Sortable list of **users who rated the store**
- Change password

### ✅ Validation (enforced on both client and server)
| Field    | Rule |
| -------- | ---- |
| Name     | 20–60 characters |
| Address  | Max 400 characters |
| Password | 8–16 characters, at least one uppercase letter and one special character |
| Email    | Standard email format, unique (case-insensitive) |

The forms give live feedback: character counters, a password-rules checklist, and inline error messages, including errors returned by the API (for example "email already registered").

### ✨ Extras
- **A distinct visual identity**: every store gets a striped shop awning and monogram in its own colour, shown on store cards, in admin lists and on the owner's storefront header
- Shoppers can switch between a **card grid** (with a sort menu) and a **sortable table**
- The admin overview shows live **top-rated stores** and **newest accounts**, and the owner dashboard shows a **1–5★ breakdown**
- Server-side **sorting, filtering and pagination** on every table
- Responsive UI: tables turn into **cards on mobile**
- Loading skeletons, empty states, toasts, a 404 page and accessible modals (Esc to close, focus handling)
- Session restore on refresh, and automatic logout when the token expires
- Security: **bcrypt** password hashing, **helmet**, CORS allow-list, rate-limited auth, parameterized SQL, whitelisted sort columns
- Seed script with realistic demo data, plus a **Docker Compose** file for Postgres

## Tech stack

| Layer     | Tech |
| --------- | ---- |
| Frontend  | React 18, Vite, React Router 6, Axios, react-hot-toast, hand-written CSS design system (Bricolage Grotesque + Figtree) |
| Backend   | Node.js, Express 4, `pg` (raw parameterized SQL), JSON Web Tokens, bcryptjs, helmet, express-rate-limit |
| Database  | PostgreSQL (enum type, check constraints, unique indexes, foreign keys, triggers) |

## Screenshots

| Login (one-click demo accounts) | Shopper — browse & rate stores |
| --- | --- |
| ![Login](docs/screenshots/login-v2.png) | ![User stores](docs/screenshots/user-stores-v2.png) |
| **Rating a store** | **Store owner dashboard** |
| ![Rate](docs/screenshots/rate-modal-v2.png) | ![Owner](docs/screenshots/owner-dashboard-v2.png) |
| **Admin — users (filter, sort, paginate)** | **Admin — stores** |
| ![Users](docs/screenshots/admin-users-v2.png) | ![Stores](docs/screenshots/admin-stores-v2.png) |
| **Admin — store owner details** | **Mobile** |
| ![User detail](docs/screenshots/admin-user-detail-v2.png) | <img src="docs/screenshots/mobile-stores-v2.png" width="300" alt="Mobile store list" /> |

## Getting started

### Prerequisites
- Node.js **18+**
- PostgreSQL **13+** (or Docker)

### 1. Clone and install

```bash
git clone https://github.com/tejasavbishnoi/store-rating-app.git
cd store-rating-app
npm run install:all        # installs server and client dependencies
```

### 2. Start PostgreSQL

Use Docker:

```bash
docker compose up -d
```

…or create the database in an existing Postgres installation:

```bash
createdb store_rating
```

### 3. Configure the server

```bash
cp server/.env.example server/.env
# edit DATABASE_URL / JWT_SECRET if needed
```

### 4. Create tables and seed demo data

```bash
npm run db:setup           # runs schema.sql, then seeds demo data
```

### 5. Run the app (two terminals)

```bash
npm run dev:server         # API → http://localhost:5001/api
npm run dev:client         # UI  → http://localhost:5173
```

The Vite dev server proxies `/api` to the Express server, so no extra configuration is needed.

> **macOS note:** the API uses port **5001** because macOS reserves port 5000 for AirPlay Receiver.

## Demo accounts

| Role         | Email                  | Password    |
| ------------ | ---------------------- | ----------- |
| Admin        | `admin@storerate.com`  | `Admin@123` |
| Store Owner  | `owner@storerate.com`  | `Owner@123` |
| Normal User  | `user@storerate.com`   | `User@1234` |

The login page also has one-click buttons that fill these in.

## Database design

```mermaid
erDiagram
    USERS ||--o| STORES : "owns (0..1)"
    USERS ||--o{ RATINGS : submits
    STORES ||--o{ RATINGS : receives

    USERS {
        serial id PK
        varchar name "20-60 chars (CHECK)"
        varchar email "unique, case-insensitive"
        varchar address "max 400"
        text password_hash "bcrypt"
        user_role role "ADMIN | USER | OWNER"
        timestamptz created_at
        timestamptz updated_at
    }
    STORES {
        serial id PK
        varchar name "20-60 chars (CHECK)"
        varchar email "unique, case-insensitive"
        varchar address "max 400"
        int owner_id FK "UNIQUE, nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    RATINGS {
        serial id PK
        int user_id FK
        int store_id FK
        smallint rating "CHECK 1-5"
        timestamptz created_at
        timestamptz updated_at
    }
```

Key points (full schema in [`server/src/db/schema.sql`](server/src/db/schema.sql)):

- **`UNIQUE (user_id, store_id)`** on ratings means one rating per user per store. Submitting and modifying a rating is a single race-safe `INSERT … ON CONFLICT DO UPDATE`.
- **`CHECK (rating BETWEEN 1 AND 5)`**, name-length checks and a **`user_role` enum** keep invalid data out even if application code has a bug.
- **Unique index on `LOWER(email)`**, so `A@x.com` and `a@x.com` can't both register.
- **`owner_id UNIQUE`** gives one store per owner. `ON DELETE SET NULL` keeps a store if its owner is removed, and ratings cascade on delete.
- Averages are computed with `AVG()` at query time, so they're never out of sync. An index on `ratings(store_id)` keeps that fast.
- A trigger keeps `updated_at` current, and the owner dashboard uses it as the "last updated" date of a rating.

## Project structure

```
store-rating-app/
├── client/                     # React (Vite)
│   └── src/
│       ├── api/                # axios instance + typed endpoint helpers
│       ├── components/         # DataTable, StarRating, Modal, FormField, Layout, route guards…
│       ├── context/            # AuthContext (session, login, logout)
│       ├── hooks/              # useListQuery (filter/sort/paginate), useForm, useDebounce
│       ├── pages/
│       │   ├── auth/           # Login, Signup
│       │   ├── admin/          # Dashboard, Users, UserDetails, Stores, add modals
│       │   ├── user/           # StoreList, RateStoreModal
│       │   └── owner/          # OwnerDashboard
│       ├── styles/index.css    # design tokens + components + responsive rules
│       └── utils/              # validators (mirror of server), formatters
├── server/                     # Express API
│   └── src/
│       ├── config/             # env loading, pg pool
│       ├── db/                 # schema.sql, migrate.js, seed.js
│       ├── middleware/         # authenticate/authorize, validation, error handler
│       ├── routes/             # URL → middleware → controller
│       ├── controllers/        # HTTP layer (req/res only)
│       ├── services/           # business logic + SQL
│       └── utils/              # validators, list-query builder, ApiError
├── docs/                       # API reference, screenshots
└── docker-compose.yml          # local PostgreSQL
```

The backend is layered: **routes → controllers → services**. Controllers only deal with HTTP, and services own the SQL, so each layer has one job and can be tested on its own.

## API overview

| Area   | Endpoints |
| ------ | --------- |
| Auth   | `POST /auth/signup` · `POST /auth/login` · `GET /auth/me` · `PATCH /auth/password` |
| Admin  | `GET /admin/stats` · `GET/POST /admin/users` · `GET /admin/users/:id` · `GET/POST /admin/stores` · `GET /admin/owners/available` |
| User   | `GET /stores` · `PUT /stores/:id/rating` |
| Owner  | `GET /owner/dashboard` |

See **[docs/API.md](docs/API.md)** for parameters, sortable fields and response formats.

## Design decisions

- **Raw SQL with `pg` instead of an ORM.** The queries are small, and writing them directly shows exactly what runs: joins, aggregates and upserts. All user input goes through `$n` parameters.
- **Safe dynamic sorting.** Column names can't be parameterized, so every sortable field maps to a whitelisted SQL expression. Anything else falls back to the default sort (`?sortBy=name;DROP TABLE users` → sorts by name).
- **Validation in three places.** The client validates for instant feedback, the API validates because clients can't be trusted, and database constraints are the last line of defense. The client and server rules are mirrored in `utils/validators.js`.
- **Roles are checked on every request.** The JWT only carries the user id. `authenticate` reloads the user from the database, so a deleted account or a changed role takes effect immediately.
- **Public sign-up always creates a `USER`.** Only an admin can create admins and store owners.
- **The store name follows the same 20–60 character rule as user names**, applying the spec's "Name" validation consistently to every name field.

## Deployment

The repo includes a [`render.yaml`](render.yaml) blueprint, so the whole app deploys to [Render](https://render.com) for free in one step:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/tejasavbishnoi/store-rating-app)

It creates:
- a **PostgreSQL** database, and
- one **web service** that runs the Express API and also serves the built React app, so everything lives on a single URL with no CORS setup.

On every start it applies the schema, and on the first start it loads the demo data. Real data is never wiped. `JWT_SECRET` is generated automatically.

> Free Render services sleep after 15 minutes without traffic, so the first request can take about 50 seconds to wake the server.

---

<div align="center">
Built by <a href="https://github.com/tejasavbishnoi">Tejasav Bishnoi</a> as a full-stack coding challenge.
</div>
