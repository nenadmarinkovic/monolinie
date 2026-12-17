<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
    <img src=".github/logo-light.svg" alt="Monolinie" width="96" height="96">
  </picture>
</p>

<h1 align="center">Monolinie</h1>

<p align="center">
  A software studio. Websites, web applications and digital products.
</p>

<p align="center">
  Next.js · TypeScript · Tailwind CSS · Better Auth · Prisma · PostgreSQL
</p>

---

This repository is Monolinie's home on the web. It has two parts that share one visual language.

## Website

The public face of the studio: what Monolinie is and what it does. Content-light and design-heavy, with big, confident typography.

- `/` home page
- `/impressum` legal notice

## Client portal

A private space shared by the studio and its clients, at `/portal`. Dense, functional screens in the same brand as the website.

| Section    | Path                  | Purpose                                         |
| ---------- | --------------------- | ----------------------------------------------- |
| Overview   | `/portal`             | Summary of active projects and what needs doing |
| Projects   | `/portal/projects`    | Project list, briefs, milestones and progress   |
| Requests   | `/portal/requests`    | To-dos, changes and fixes                       |
| Messages   | `/portal/messages`    | Conversations with the studio                   |
| Invoices   | `/portal/invoices`    | Invoices issued by the studio                   |
| Settings   | `/portal/settings`    | Account, security and appearance                |

Users are either `ADMIN` (the studio) or `CLIENT`. Accounts are created by the studio or when a client sends a brief; there is no open sign-up.

Ways to sign in:

- email and password, with optional two-factor authentication (authenticator app and backup codes);
- a one-time sign-in link sent by email (15 minutes);
- Google or Microsoft, for an address that already has an account (each is on once its credentials are set).

## Brand

- **Logo:** the Monolinie mark, a single continuous line. Source files live in `../brand`; in the app it is the `Logo` component (`src/components/logo.tsx`), which draws in `currentColor`.
- **Type:** Untitled Sans and Tiempos Text (Klim Type Foundry), self-hosted from `src/app/fonts`.
- **Themes:** light and dark via `next-themes`.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4, Radix UI primitives, Hugeicons
- [Better Auth](https://better-auth.com) for authentication
- [Prisma](https://prisma.io) 7 with PostgreSQL 16
- [Brevo](https://brevo.com) for transactional email

## Getting started

Requires Node.js 22+ and Docker.

```bash
cp .env.example .env
npm install
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database runs in Docker on port `5434`.

### Environment

| Variable                                    | Description                                  |
| ------------------------------------------- | -------------------------------------------- |
| `DATABASE_URL`                              | PostgreSQL connection string                 |
| `BETTER_AUTH_SECRET`                        | Generate with `openssl rand -base64 32`      |
| `BETTER_AUTH_URL`                           | Base URL of the app                          |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional; enables Google sign-in             |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` | Optional; enables Microsoft sign-in |
| `MICROSOFT_TENANT_ID`                       | Microsoft tenant; `common` allows any account |
| `BREVO_API_KEY`                             | Brevo API key for outgoing mail              |
| `MAIL_FROM`                                 | Sender address for outgoing mail             |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET`   | Private bucket for attached files, e.g. Hetzner Object Storage: `https://fsn1.your-objectstorage.com`, `fsn1` |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Keys for the bucket. Without the `S3_` variables, files are kept in `.uploads` during development; production needs them |

### Seed accounts

`npm run db:seed` resets the database with sample data (it refuses to run in production):

| Role   | Email                     | Password      |
| ------ | ------------------------- | ------------- |
| Admin  | `admin@monolinie.local`   | `monolinie`   |
| Client | `lena@atelier-hofer.test` | `password123` |
| Client | `tom@nordlicht.test`      | `password123` |

## Scripts

| Command              | Description                                       |
| -------------------- | ------------------------------------------------- |
| `npm run dev`        | Start the dev server                              |
| `npm run build`      | Generate the Prisma client and build              |
| `npm start`          | Apply migrations and run the production build     |
| `npm run lint`       | Lint                                              |
| `npm run db:up`      | Start PostgreSQL in Docker                        |
| `npm run db:down`    | Stop PostgreSQL                                   |
| `npm run db:migrate` | Create and apply migrations                       |
| `npm run db:seed`    | Reset the database with sample data               |
| `npm run db:studio`  | Open Prisma Studio                                |

## Project structure

```
prisma/              schema, migrations and seed
src/app/             routes: website, (auth), (portal), api/auth
src/components/      shared components; portal/, settings/, ui/
src/lib/             auth, database, mail, navigation and data helpers
src/generated/       generated Prisma client
```
