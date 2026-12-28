# Meeting Room Booking

Next.js 16 (App Router, Cache Components) with PostgreSQL.

## Run locally

Needs Node 24.15+ and Docker.

```bash
npm install
cp .env.example .env   # then set JWT_SECRET: openssl rand -base64 48
npm run db:up
npm run dev
```

## Checks

A Husky pre-commit hook runs the Prettier check, lint, tests and build. The commit is
blocked if any of them fails. `npm install` sets the hook up.

```bash
npm run format   # fix formatting
npm run format:check && npm run lint && npm test && npm run build
```
