# TCIT Full Stack Challenge

Post management application for the TCIT Cloud Solutions technical challenge.
The NestJS backend exposes the posts API and persists posts in PostgreSQL.
Post Manager provides the Spanish React interface for listing, creating, filtering and deleting posts.

## Local setup

Use Node.js 24.15.0 and npm 11 or later. Run `npm ci` from the repository root
when bootstrapping a checkout. Supply `DATABASE_URL` through the untracked root
`.env` or the process environment for Prisma. See
[development](docs/DEVELOPMENT.md#local-database) for connection details.

```sh
npm run db:up
npm run db:deploy
npm run db:generate
NODE_ENV=development npm run dev
```

Open `http://localhost:5173`. The API defaults to `http://localhost:3000/api/posts`.
Development Swagger is
available at `/api/docs` and `/api/docs/openapi.json`. See the
[API contract](docs/API.md) for request and response shapes and
[testing](docs/TESTING.md#frontend-validation) for local checks and browser tests.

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
