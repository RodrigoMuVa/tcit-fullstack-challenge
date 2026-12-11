# Development

## Repository baseline

The root npm workspace owns the lockfile and scripts. The active workspaces
are `apps/backend` and `apps/frontend`. The `packages/*` pattern currently
has no workspace. NestJS serves the posts API and Post Manager runs with React
Strict Mode enabled. The initial Prisma migration is applied locally.

| Area               | Installed versions                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Toolchain          | Node.js 24.15.0, npm 11.12.1, Prettier 3.10.2                                                      |
| Frontend           | React 19.3.1, Vite 8.4.2, Redux Toolkit 2.16.0, React Redux 9.3.1, Material UI 9.6.0, Axios 1.22.0 |
| Backend            | NestJS core 11.2.12, Swagger 11.4.8, Prisma CLI/client/adapter 7.10.1, pg 8.23.1                   |
| Static checks      | Backend TypeScript 5.9.3 and ESLint 9.39.5, frontend TypeScript 6.0.3 and ESLint 10.16.0           |
| Tests and database | Jest 30.5.2, ts-jest 29.4.15, Supertest 7.3.2, Compose image postgres:17-alpine                    |

The frontend test stack uses Vitest 5.1.2, React Testing Library 16.3.3,
jsdom 31.2.0 and Playwright 1.66.0. The quality workflow is under
`.github/workflows/quality.yml`.

## Frontend setup

Run `npm run dev -w frontend` after starting the backend. To start both,
run `NODE_ENV=development npm run dev` from the root. Vite reads the root
environment via `envDir` and exposes the public `VITE_` namespace. Set
`VITE_API_URL` to the API base ending in `/api` (default
`http://localhost:3000/api`). Keep database URLs and other backend settings
outside that namespace. Restart Vite after changing environment values.
[Shared Vite options](https://vite.dev/config/shared-options)

The application and tool configuration both enable TypeScript strict mode.
Both workspaces resolve `@types/node` 24.19.5 on Node 24.15.0. Frontend
typecheck, Vite builds, Vitest and Playwright were verified on that runtime.
Use npm 11.21.3 to inspect or update scoped overrides. The existing Node
installation's npm 11.12.1 can install the final lockfile with `npm ci`.
See [the dependency review](SECURITY.md) for the older CLI's diagnostic limitation.

## Backend setup

Run `npm ci` at the repository root on a fresh checkout. Run
`npm run db:generate` before backend lint, type checking, tests and builds.
The generation step also works in build-only CI without a database connection
or database credentials. The integration job requires a migrated test database.

Startup loads the root `.env`, with existing process environment values taking
precedence. Set a direct PostgreSQL `DATABASE_URL`. `HOST` accepts an IPv4 or
IPv6 address and defaults to `127.0.0.1`. Set `HOST=0.0.0.0` explicitly if a
container needs to receive traffic through a published port. Restrict access at
the deployment boundary. `PORT` defaults to 3000 and `CORS_ORIGIN` defaults to
`http://localhost:5173`. Set `CORS_ORIGIN` to one
HTTP(S) origin without a path or trailing slash. Set `NODE_ENV=development`
to expose Swagger. Start with `npm run start:dev -w backend`, or build with
`npm run build -w backend` and run `npm run start:prod -w backend`.

## Browser test server

Playwright builds with the test API URL into `apps/frontend/node_modules/.cache/posts-e2e`
and serves it with Vite preview on `127.0.0.1:4317`. The development server
can continue on 5173. This avoids Vite's second-dev-server lock with the existing
protection enabled. The test API uses port 4300. See [browser tests](TESTING.md#browser-suite).

## Local database

Compose starts PostgreSQL on loopback port 5432 with a named volume and
health check. Keep `DATABASE_URL` in the root untracked environment file or
inject it into the process. Configure it using the matching local Compose
database and credentials. Prisma reads the root environment through
`apps/backend/prisma.config.ts`. The generated CommonJS client lives under
`apps/backend/src/generated/prisma` and is ignored.

- `npm run db:up` starts PostgreSQL.
- `npm run db:validate` checks the schema.
- `npm run db:status` compares local migrations with the configured database.
- `npm run db:deploy` applies existing migrations to the intended database.
- `npm run db:generate` generates the client.
- `npm run db:migrate -- --name <name>` creates and applies a development
  migration when an authorized schema change needs one.

See [testing](TESTING.md) for validation commands and database isolation.

## Project Skills

Keep canonical skill directories under `.agents/skills/`. Claude Code has one
relative directory symlink per skill under `.claude/skills/`, pointing to
`../../.agents/skills/<name>`. Both agents discover the required frontmatter
from their respective project paths. Edit the canonical file and use a
checkout that preserves symlinks. From the repository root, verify each link
resolves to its matching directory and both entry points read identical
content. Use `$skill-name` in Codex or `/skill-name` in Claude Code from a
trusted checkout for a discovery smoke test. [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills), [Claude Code skill discovery](https://code.claude.com/docs/en/skills)

## Optional MCP integrations

| Integration             | Use                                                             | Recommendation                                                                                  |
| ----------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| GitHub                  | Read PR diffs, review threads and Actions failures              | Consider repository-scoped read access when collaboration starts.                               |
| Figma                   | Inspect approved layouts and components                         | Consider read access when a design file exists.                                                 |
| Technical documentation | Locate version-specific Prisma, NestJS and Redux guidance       | Start with official documentation. Consider a connector if repeated lookups slow review.        |
| Browser or Playwright   | Inspect failed interactions, accessibility and network behavior | Consider for local debugging. Keep repeatable acceptance assertions in Playwright tests and CI. |

These are optional development integrations. Application builds and runtime
remain independent of MCP. Connector setup and credentials require a separate decision.

## Docker delivery

With Docker Compose v2 and `openssl` installed, run `./scripts/delivery-up.sh`
from the repository root. The delivery UI and API share
`http://localhost:8080`. To choose a different loopback port, run
`DELIVERY_PORT=8081 ./scripts/delivery-up.sh`.

The script writes a generated database password to Git-ignored `.env.delivery`
with private permissions on the first run. Retain that file with the delivery
volume. PostgreSQL and NestJS have no published host ports. The development
database and `npm run db:up` / `npm run dev` workflow use the original Compose file.

Stop delivery containers while preserving the database:

```sh
docker compose --env-file .env.delivery -f compose.delivery.yml down
```
