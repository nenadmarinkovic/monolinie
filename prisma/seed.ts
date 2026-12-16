import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed in production.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function user(email: string, name: string, password: string, role: "ADMIN" | "CLIENT") {
  const u = await prisma.user.create({ data: { email, name, role, emailVerified: true } });
  await prisma.account.create({
    data: { userId: u.id, accountId: u.id, providerId: "credential", password: await hashPassword(password) },
  });
}

async function main() {
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();

  await user("admin@monolinie.local", "Nenad Marinković", "monolinie", "ADMIN");
  await user("lena@atelier-hofer.test", "Lena Hofer", "password123", "CLIENT");

  console.log("Seeded. admin@monolinie.local / monolinie · lena@atelier-hofer.test / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
