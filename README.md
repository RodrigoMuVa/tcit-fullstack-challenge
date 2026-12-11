# TCIT Full Stack Challenge

Post management application for the TCIT Cloud Solutions technical challenge.
The NestJS backend exposes the posts API and persists posts in PostgreSQL.
The React workspace is scaffolded. The posts UI and browser tests are planned.

## Local setup

Use Node.js 24.15.0 and npm 11 or later. Run `npm ci` from the repository root
when bootstrapping a checkout. Supply `DATABASE_URL` through the untracked root
`.env` or the process environment for Prisma. See
[development](docs/DEVELOPMENT.md#local-database) for connection details.

```sh
npm run db:up
npm run db:deploy
npm run db:generate
NODE_ENV=development npm run start:dev -w backend
```

The API defaults to `http://localhost:3000/api/posts`. Development Swagger is
available at `/api/docs` and `/api/docs/openapi.json`. See the
[API contract](docs/API.md) for request and response shapes and
[testing](docs/TESTING.md#backend-validation) for local checks.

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
