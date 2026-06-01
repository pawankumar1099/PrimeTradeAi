# PrimeTradeAI Assessment

Scalable full-stack reference implementation for a REST API with authentication, role-based access, CRUD operations, API documentation, and a simple React/Vite admin dashboard.

## Stack

- Backend: Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT, bcrypt
- Frontend: React, Vite, TypeScript
- Docs: Swagger UI at `/api-docs`
- Auth: httpOnly JWT cookie

## Features

- User registration and login with hashed passwords
- JWT authentication stored in secure cookies
- Role-based access for `USER` and `ADMIN`
- CRUD APIs for tasks
- API versioning under `/api/v1`
- Validation, consistent error handling, and protected routes
- Swagger docs and a Postman collection
- Basic frontend for register/login, dashboard access, and task CRUD

## Quick Start

1. Start PostgreSQL:

```bash
docker compose up -d
```

2. Install dependencies from the repository root:

```bash
npm install
```

3. Configure the backend environment:

Copy `backend/.env.example` to `backend/.env` and update values if needed.

4. Create the database schema and seed demo users:

```bash
npm run migrate --workspace backend
npm run seed --workspace backend
```

5. Run the apps:

```bash
npm run dev
```

Backend: `http://localhost:4000`
Frontend: `http://localhost:5173`
Swagger: `http://localhost:4000/api-docs`

## Demo Accounts

- Admin: `admin@primetrade.ai` / `Admin123!`
- User: `user@primetrade.ai` / `User12345!`

## API Overview

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/logout`
- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PUT /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`
- `GET /api/v1/admin/users`

## Scalability Note

This codebase is organized by feature boundaries rather than by transport layer alone, so new modules can be added without flattening the domain. For scale-out, the next practical steps are to move read-heavy endpoints behind caching, split auth/task/admin domains into separate services only when load warrants it, and place the API behind a load balancer with stateless horizontal scaling.

## Scripts

- `npm run dev` - run backend and frontend together
- `npm run build` - build both apps
- `npm run seed --workspace backend` - seed demo users
- `npm run migrate --workspace backend` - create/apply Prisma migrations