# Monolinie

Monolinie is a software studio. It designs and builds software (websites, web applications and digital products) for clients.

This repository is Monolinie's home on the web. It has two parts:

## 1. Website

The public face of the studio. It explains what Monolinie is and what it does.

- Modern and graphic: big, confident typography (the home page states in large type what Monolinie is).
- A header with the logo and navigation links.
- Content-light, design-heavy.

## 2. Client portal

A private space shared by the studio and its clients. Clients use it to:

- start a new project (brief the studio on what they need);
- follow the progress of their projects;
- comment and discuss with the studio;
- set what has to be done or adjusted (to-dos, changes, fixes);
- receive and view invoices.

The studio uses it to manage those projects, respond to clients, post progress and issue invoices.

The portal is interface-heavy: dense, functional screens. It must still look and feel like the same brand as the website.

## Brand & conventions

- **Typography:** Untitled Sans and Untitled Serif (Klim Type Foundry).
- **Logo:** the Monolinie mark, a single continuous line. Source files live in the `brand` folder outside this repo (`../brand`).
- **Themes:** light and dark, via `next-themes`.
- **Auth:** the same tooling as the owner's other projects (Better Auth, as used in the Sprachenwald project).
- **Stack:** Next.js, TypeScript, Tailwind CSS.
- The website and the portal share one visual language (colours, type, components).

## Working in this repo

The project is being built step by step. Do only what is asked in each step. Don't scaffold features, pages or dependencies ahead of time.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
