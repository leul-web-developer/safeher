# SAFE HER

SAFE HER is a modular platform prototype based on the public SAFE HER site. It keeps the original site's public information architecture and is explicit about which safety services are not available. The included React frontend and NestJS API provide real account sessions, role checks, and database-backed learning, opportunity, community, venture, and contact features.

## Requirements

- Node.js 20.19+ (or 22.12+)
- PostgreSQL 15+

## Setup

1. Start the development database with `docker compose up -d postgres`, then copy the environment template with `Copy-Item .\api\.env.example .\api\.env`. The credentials in the example and Compose file are for local development only.
2. Set `DATABASE_URL` to that database. Set a long, unique `SESSION_SECRET` even though session tokens are opaque and stored hashed.
3. From the project root, install dependencies with `npm install`, `npm install --prefix .\web`, and `npm install --prefix .\api`.
4. Generate the Prisma client and apply the checked-in migration with `npm run db:generate --prefix .\api` and `npm run db:migrate --prefix .\api`.
5. Add clearly labeled sample content with `npm run db:seed --prefix .\api`.
6. Run `npm run dev` from the root. The web app is at `http://localhost:5173`, and the API is proxied at `/api`.

The optional `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` environment variables create an institutional administrator during seeding. Roles cannot be chosen during public registration. Use separate, strong credentials and rotate or remove the seed account before any real deployment.

## Important safety and privacy boundaries

- This repository is a development prototype, not an emergency service or a supported case-reporting service. It does not dispatch alerts, contact authorities, or accept sensitive protection reports.
- Do not enter real safety-case details in the general contact form. A future case-management service needs independent safeguarding, legal, operational, and security review before it can accept real reports.
- Seed opportunity records are illustrative and are not verified or open for application.
- PostgreSQL, secure cookie sessions, password hashing, and server-side role checks are implemented, but deployment hardening, email verification, password recovery, MFA, backups, audit operations, and production monitoring still need configuration and review.

## Existing reference files

- `index.html` is the supplied dashboard concept and module content.
- `architecture.html` is the supplied proposed national-platform architecture. Named institutions and integrations in it are proposals, not existing partnerships.
