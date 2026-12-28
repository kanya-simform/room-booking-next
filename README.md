# Meeting Room Booking

Next.js 16 (App Router, Cache Components) with PostgreSQL.

## Run locally

Needs Node 24.15+ and Docker.

```bash
npm install
cp .env.example .env   # then set JWT_SECRET (openssl rand -base64 48) and seed passwords
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

`npm run test:db` runs the database tests against `meeting_rooms_test`. They need the
database running, so the pre-commit hook does not include them.

## Checks

A Husky pre-commit hook runs the Prettier check, lint, tests and build. The commit is
blocked if any of them fails. `npm install` sets the hook up.

```bash
npm run format   # fix formatting
npm run format:check && npm run lint && npm test && npm run build
```
