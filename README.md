# Village Development Management Platform

A production-ready, full-stack civic-tech platform for managing village development projects, public contributions, community engagement, and transparency reporting.

## Tech Stack

**Frontend:** React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion + Redux Toolkit + TanStack Query + React Hook Form + Zod + Recharts + Lucide Icons

**Backend:** Node.js + Express + TypeScript + MongoDB + Mongoose + JWT (with refresh tokens) + RBAC + Zod validation + Helmet + Rate limiting + Winston logging

**DevOps:** Docker + Docker Compose + NGINX + PM2

## Project Structure

```
VProject/
├── backend/                 # Express + TypeScript REST API
│   ├── src/
│   │   ├── config/          # DB, ENV, logger
│   │   ├── constants/       # Roles, statuses, enums
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, RBAC, validation, error
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Versioned API routes (/api/v1)
│   │   ├── services/        # Business logic
│   │   ├── validators/      # Zod schemas
│   │   ├── utils/           # ApiError, ApiResponse, helpers
│   │   ├── helpers/         # Upload, mail, etc.
│   │   ├── jobs/            # Cron jobs / background tasks
│   │   ├── types/           # Shared TS types
│   │   ├── app.ts           # Express app
│   │   └── server.ts        # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                # React + Vite + TypeScript SPA
│   ├── src/
│   │   ├── api/             # Axios + API services
│   │   ├── components/      # UI, layout, shared
│   │   ├── pages/           # Public + Auth + Admin
│   │   ├── store/           # Redux Toolkit
│   │   ├── hooks/           # Custom hooks
│   │   ├── routes/          # Route guards
│   │   ├── lib/             # Utilities
│   │   └── types/
│   ├── public/
│   ├── Dockerfile
│   ├── vite.config.ts
│   └── tailwind.config.ts
│
├── nginx/                   # NGINX reverse-proxy config
├── docker-compose.yml       # Full-stack orchestration
└── docs/                    # Deployment guide
```

## Quick Start

### Prerequisites
- Node.js 20+, npm 10+
- MongoDB Atlas account (or local MongoDB)
- Docker + Docker Compose (optional)

### 1. Clone & install

```bash
git clone <repo> && cd VProject

# Backend
cd backend
cp .env.example .env        # fill in MongoDB Atlas URI, JWT secrets
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Configure environment

Edit `backend/.env` with your MongoDB Atlas URI, JWT secrets, Cloudinary keys, and **village identity** (VILLAGE_NAME, VILLAGE_TAGLINE, etc.).

### 3. Run in development

```bash
# Terminal 1 — backend
cd backend && npm run dev    # http://localhost:5000

# Terminal 2 — frontend
cd frontend && npm run dev   # http://localhost:5173
```

### 4. Run with Docker

```bash
docker compose up --build
# App: http://localhost
# API: http://localhost/api/v1
```

## User Roles

| Role         | Capabilities |
|--------------|--------------|
| Super Admin  | Full system access, manage admins/roles, approve projects, analytics, monetization |
| Admin        | Manage projects, contributions, comments, announcements, users |
| Editor       | Draft content, upload media, create announcements, submit updates |
| Public User  | View content, submit comments & update requests, track transparency |

## API Versioning

All API routes are versioned under `/api/v1`. See `backend/src/routes/index.ts`.

## Deployment

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for full deployment guide (Vercel + Render/EC2 + Atlas + Cloudinary).

## Security Highlights

- JWT access + refresh token rotation
- bcrypt password hashing (12 rounds)
- Helmet, CORS, rate-limit, mongo-sanitize, XSS-clean
- Role-Based Access Control (RBAC) middleware
- Zod input validation on all endpoints
- Winston audit logging
- Secure HTTP-only cookies for refresh tokens

## License

MIT
