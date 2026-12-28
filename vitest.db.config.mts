import { defineConfig } from "vitest/config";

const databaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgresql://meeting:meeting@localhost:5433/meeting_rooms_test";

if (!new URL(databaseUrl).pathname.endsWith("_test")) {
  throw new Error("TEST_DATABASE_URL must point to a database whose name ends in _test");
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["src/**/*.db.test.ts"],
    globalSetup: ["./vitest.db.setup.ts"],
    fileParallelism: false,
    env: {
      DATABASE_URL: databaseUrl,
      JWT_SECRET: "test-only-secret-that-is-long-enough-to-pass",
    },
  },
});
