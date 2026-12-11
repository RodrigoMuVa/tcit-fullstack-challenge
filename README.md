# TCIT Full Stack Challenge

Post management application for the TCIT Cloud Solutions technical challenge.
The React and NestJS workspaces are scaffolded. PostgreSQL and the initial
Prisma migration are in place locally. The posts API, UI and feature tests are
planned.

## Local setup

Use Node.js 24.15.0 and npm 11 or later. Run `npm ci` from the repository root
when bootstrapping a checkout. Supply `DATABASE_URL` through the untracked root
`.env` or the process environment for Prisma. See
[development](docs/DEVELOPMENT.md#local-database) for connection details.

```sh
npm run db:up
npm run db:deploy
npm run db:generate
npm run dev
```

The Nest scaffold defaults to port 3000. Vite prints the frontend URL.

## Project documentation

- [Challenge requirements](docs/REQUIREMENTS.md)
- [Architecture and decision records](docs/ARCHITECTURE.md)
- [REST API contract](docs/API.md)
- [Testing and quality](docs/TESTING.md)
- [Security and dependencies](docs/SECURITY.md)
- [Development and agent skills](docs/DEVELOPMENT.md)
- [Feature specification](specs/001-post-management/spec.md),
  [plan](specs/001-post-management/plan.md),
  [tasks](specs/001-post-management/tasks.md) and
  [acceptance criteria](specs/001-post-management/acceptance-criteria.md)
