export const PORT = 3100;

export const TIME_ZONE = "Asia/Kolkata";

export const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? "postgresql://meeting:meeting@localhost:5433/meeting_rooms_e2e";

export const ADMIN = { email: "admin@e2e.test", password: "E2e-admin-pass1!" };

export const USER = { name: "Priya Shah", email: "priya@e2e.test", password: "E2e-user-pass1!" };
