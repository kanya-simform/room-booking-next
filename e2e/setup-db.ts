import { execSync } from "node:child_process";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { ADMIN, DATABASE_URL } from "./settings";

async function main() {
  if (!new URL(DATABASE_URL).pathname.endsWith("_e2e")) {
    throw new Error("E2E_DATABASE_URL must point to a database whose name ends in _e2e");
  }

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL },
  });

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });
  try {
    await prisma.meeting.deleteMany();
    await prisma.room.deleteMany();
    await prisma.user.deleteMany();
    await prisma.user.create({
      data: {
        name: "Admin",
        email: ADMIN.email,
        passwordHash: await hashPassword(ADMIN.password),
        role: "ADMIN",
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
