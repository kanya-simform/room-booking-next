# Meeting Room Booking

Book meeting rooms without double bookings. Next.js 16 (App Router, Cache Components),
PostgreSQL, Prisma 7 and Tailwind.

## Features

| Role  | Can do                                                                                    |
| ----- | ----------------------------------------------------------------------------------------- |
| Admin | Manage rooms and users, book rooms, see every booking on a calendar, cancel any of them   |
| User  | See rooms and their schedules, book them, see their own bookings and cancel upcoming ones |

Both roles get light and dark themes.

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

| Variable       | Purpose                                     |
| -------------- | ------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string                |
| `JWT_SECRET`   | Signs access tokens, at least 32 characters |
| `APP_TIMEZONE` | The office time zone used for all bookings  |
| `SEED_*`       | Accounts created by `npm run db:seed`       |

## Booking rules

- A booking starts in the future and lasts 15 minutes to 8 hours.
- A room can't hold two overlapping bookings. A PostgreSQL exclusion constraint enforces this.
- Users see other people's slots only as "Booked".
- Deleted rooms and deactivated users are kept for history.
- A room with upcoming bookings can't be deleted. Deactivating a user cancels theirs.

## Project layout

| Path           | Contents                           |
| -------------- | ---------------------------------- |
| `src/app`      | Pages and layouts                  |
| `src/actions`  | Server actions (all writes)        |
| `src/lib/dal`  | Database access and business rules |
| `src/lib/auth` | Tokens, sessions and role checks   |
| `src/proxy.ts` | Redirects and access token renewal |
| `prisma`       | Schema, migrations and seed        |
| `e2e`          | Browser tests                      |

## Tests

```bash
npm test          # unit tests
npm run test:db   # database tests, uses meeting_rooms_test
npm run test:e2e  # browser tests, uses meeting_rooms_e2e
```

The last two need the database running (`npm run db:up`). Before the first browser test run:
`npx playwright install chromium`.

A Husky pre-commit hook runs the Prettier check, lint, unit tests and build.

## Security

- Sessions use a 15-minute access token and a rotating 7-day refresh token in `httpOnly`
  cookies. Only a hash of the refresh token is stored.
- Every page and action checks the signed-in user against the database.
- Sign-in is limited to 5 attempts per address and account, and 20 per account, each 15 minutes.

Before putting this on the internet:

- Serve it over HTTPS behind a proxy that sets `x-forwarded-for` itself.
- The sign-in limit is held in memory, so it only works with a single server.
- Anyone can lock an account out for 15 minutes by guessing its password 20 times.
- There is no Content Security Policy yet.
- Changing your own password doesn't sign out your other devices.
- Seeded passwords only need 8 characters. Change them after the first sign-in.
- Replace the database password in `docker-compose.yml`.
