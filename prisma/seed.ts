import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed in production.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const days = (n: number) => new Date(Date.now() + n * 86_400_000);

async function user(email: string, name: string, password: string, role: "ADMIN" | "CLIENT", company?: string) {
  const u = await prisma.user.create({ data: { email, name, role, company, emailVerified: true } });
  await prisma.account.create({
    data: { userId: u.id, accountId: u.id, providerId: "credential", password: await hashPassword(password) },
  });
  return u;
}

async function main() {
  await prisma.milestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();

  const studio = await user("admin@monolinie.local", "Nenad Marinković", "monolinie", "ADMIN");
  const lena = await user("lena@atelier-hofer.test", "Lena Hofer", "password123", "CLIENT", "Atelier Hofer");
  const tom = await user("tom@nordlicht.test", "Tom Berger", "password123", "CLIENT", "Nordlicht Coffee");

  await prisma.project.create({
    data: {
      name: "Atelier Hofer website",
      summary:
        "A new portfolio website for an architecture studio. Large imagery, a project archive with filters, bilingual (DE/EN), editable by the team without a developer.",
      goals: "Launch before the spring exhibition.\nReplace the old WordPress site.\nA CMS the team can actually use.",
      type: "WEBSITE",
      status: "ACTIVE",
      budget: "€15k–40k",
      startDate: days(-38),
      deadline: days(45),
      preview: "atelier-hofer",
      clientId: lena.id,
      milestones: {
        create: [
          { title: "Discovery & content audit", status: "DONE", dueDate: days(-30), position: 0, description: "Interviews, sitemap, content inventory." },
          { title: "Visual direction", status: "DONE", dueDate: days(-16), position: 1, description: "Two directions, one chosen, typography locked." },
          { title: "Design system & key pages", status: "IN_PROGRESS", dueDate: days(4), position: 2, description: "Home, project detail and archive templates." },
          { title: "Build & CMS", status: "UPCOMING", dueDate: days(28), position: 3 },
          { title: "Content entry & launch", status: "UPCOMING", dueDate: days(45), position: 4 },
        ],
      },
      requests: {
        create: [
          { title: "Show the year next to each project", createdAt: days(-1) },
          { title: "Larger images on the archive page", status: "IN_PROGRESS", createdAt: days(-4), description: "The thumbnails feel small on a wide screen." },
          { title: "Replace the portrait on the studio page", status: "DONE", createdAt: days(-12) },
        ],
      },
      messages: {
        create: [
          { authorId: studio.id, createdAt: days(-3), body: "The archive page is on the preview now. Filters work by year, type and place." },
          { authorId: lena.id, createdAt: days(-2.9), body: "Looks great. Could the filters stay visible while scrolling?" },
          { authorId: studio.id, createdAt: days(-2), body: "Yes, they stick to the top now. Have a look when you have a minute." },
        ],
      },
      reads: {
        create: [
          { userId: studio.id, readAt: days(-2) },
          { userId: lena.id, readAt: days(-2.9) },
        ],
      },
    },
  });

  await prisma.project.create({
    data: {
      name: "Brand refresh",
      summary: "Refresh the Atelier Hofer logo and stationery to match the new website, keeping the existing wordmark recognisable.",
      type: "OTHER",
      typeOther: "Brand refresh",
      status: "REQUESTED",
      budget: "Under €5k",
      clientId: lena.id,
    },
  });

  await prisma.project.create({
    data: {
      name: "Nordlicht ordering app",
      summary: "A pre-order web app for three coffee shops: browse the menu, order ahead, pick up without queuing. Staff dashboard for incoming orders.",
      type: "PLATFORM",
      status: "PROPOSAL",
      budget: "€15k–40k",
      deadline: days(120),
      clientId: tom.id,
      milestones: {
        create: [
          { title: "Prototype & user testing", position: 0, dueDate: days(25) },
          { title: "Ordering flow", position: 1, dueDate: days(60) },
          { title: "Staff dashboard", position: 2, dueDate: days(90) },
          { title: "Pilot in one shop", position: 3, dueDate: days(120) },
        ],
      },
    },
  });

  console.log("Seeded. admin@monolinie.local / monolinie · lena@atelier-hofer.test / password123 · tom@nordlicht.test / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
