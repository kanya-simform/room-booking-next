import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
import { PrismaClient, type Role } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const seedEnv = z.object({
  DATABASE_URL: z.url(),
  SEED_ADMIN_EMAIL: z.email(),
  SEED_ADMIN_PASSWORD: z.string().min(8),
  SEED_USER_EMAIL: z.email(),
  SEED_USER_PASSWORD: z.string().min(8),
});

const rooms = [
  { name: "Conference room 802", location: "Floor 8", capacity: 12 },
  { name: "Conference room 901", location: "Floor 9", capacity: 6 },
  { name: "Conference room 1001", location: "Floor 10", capacity: 4 },
];

async function main() {
  const env = seedEnv.parse(process.env);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });

  async function createUser(name: string, email: string, password: string, role: Role) {
    await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: {},
      create: {
        name,
        email: email.toLowerCase(),
        passwordHash: await hashPassword(password),
        role,
      },
    });
  }

  try {
    await createUser("Admin", env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD, "ADMIN");
    await createUser("Demo User", env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD, "USER");
    for (const room of rooms) {
      await prisma.room.upsert({ where: { name: room.name }, update: {}, create: room });
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
