# Ledger — Portfolio Management System

A full-stack portfolio/project management app built with **Next.js (App Router) + PostgreSQL**.

Every frontend page talks to backend API routes under `src/app/api/*` — there's no mock data.

## Features

- **Authentication** — email/password registration & login, JWT stored in an httpOnly cookie, protected `/dashboard/*` routes via `src/proxy.ts` (Next's middleware convention).
- **Dashboard** — live stats (total/in-progress/completed/on-hold projects), recent activity feed, notifications with mark-as-read.
- **Project management** — create, edit, delete projects; upload a project image; status field (planned / in progress / completed / on hold).
- **Profile management** — update name/email, change password, upload a profile picture.
- Responsive layout (sidebar collapses to the content flow on small screens via Tailwind).

## Tech stack

- Next.js 16 (App Router, TypeScript)
- PostgreSQL via the `pg` driver (plain SQL, no ORM)
- Tailwind CSS v4
- JWT auth (`jsonwebtoken` + `bcryptjs`)
- Zod for request validation

## Getting started

### 1. Install dependencies

    npm install

### 2. Set up PostgreSQL

Create a database and load the schema:

    createdb portfolio_pms
    psql -d portfolio_pms -f db/schema.sql

(Or point `DATABASE_URL` at any Postgres instance — Docker, Supabase, Neon, RDS, etc. Just run `db/schema.sql` against it once.)

### 3. Configure environment variables

    cp .env.example .env

Edit `.env`:

    DATABASE_URL="postgresql://user:password@localhost:5432/portfolio_pms"
    JWT_SECRET="a-long-random-string"

### 4. Run the dev server

    npm run dev

Visit `http://localhost:3000` — you'll land on `/login`. Click **Create an account** to register your first user, then you're in the dashboard.

### 5. Build for production

    npm run build
    npm start

## Project structure

    db/schema.sql                  PostgreSQL schema (users, projects, activity_log, notifications)
    src/lib/db.ts                  pg connection pool
    src/lib/auth.ts                password hashing, JWT sign/verify, session cookie helpers
    src/lib/uploads.ts             image upload helper (saves to /public/uploads)
    src/proxy.ts                   route protection (redirects unauthenticated users)
    src/app/api/**                 REST-style API routes (auth, projects, profile, dashboard)
    src/app/login, /register       auth pages
    src/app/dashboard/**           dashboard, projects (list/edit), profile — all client components
                                    that call the API routes above
    src/components/**              Sidebar, StatCard, ProjectCard, StatusTag, form fields

## Notes on uploads

Uploaded images (project photos, avatars) are written to `public/uploads/projects` and
`public/uploads/avatars` on disk. This works for local dev and single-instance deploys.
For a multi-instance production deployment, swap `src/lib/uploads.ts` to write to S3 or
another object store instead of the local filesystem — every other route calls into that
one file, so it's a single place to change.

## Security notes

- Passwords are hashed with bcrypt (cost factor 10).
- Sessions are JWTs in an httpOnly, sameSite=lax cookie — not readable from client JS.
- All project/profile API routes check `user_id` ownership before reading or writing.
- Set a strong, random `JWT_SECRET` in production (`.env.example` ships with a placeholder only).
