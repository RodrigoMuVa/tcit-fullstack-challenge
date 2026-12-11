# Development

## Repository baseline

The root npm workspace owns the lockfile and scripts. The active workspaces
are `apps/backend` and `apps/frontend`. The `packages/*` pattern currently
has no workspace. Both apps are still scaffolds. The frontend entry point
already enables Strict Mode. Nest startup defaults to port 3000. Prisma is
configured, and the initial migration is applied locally.

| Area               | Installed versions                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Toolchain          | Node.js 24.15.0, npm 11.12.1, Prettier 3.10.2                                                      |
| Frontend           | React 19.3.1, Vite 8.4.2, Redux Toolkit 2.16.0, React Redux 9.3.1, Material UI 9.6.0, Axios 1.22.0 |
| Backend            | NestJS core 11.2.12, Swagger 11.4.8, Prisma CLI/client/adapter 7.10.1, pg 8.23.1                   |
| Static checks      | Backend TypeScript 5.9.3 and ESLint 9.39.5, frontend TypeScript 6.0.3 and ESLint 10.16.0           |
| Tests and database | Jest 30.5.2, ts-jest 29.4.15, Supertest 7.3.2, Compose image postgres:17-alpine                    |

Vitest, React Testing Library, Playwright and GitHub Actions are planned.

## Configuration follow-ups

- Declare strict mode explicitly in the backend and both frontend TypeScript
  configs. The backend currently enables only selected strict checks. The
  frontend does not declare strict mode and relies on compiler defaults.
- Align frontend Node types (26) with the Node 24 runtime where applicable.
  Review TypeScript and ESLint version alignment separately from feature work.
  Workspace-specific Node and browser lint rules are expected.
- Prettier is declared at root and in the backend and currently resolves to one
  installation. The backend has a separate nearest Prettier config and an
  ESLint line-ending override. The frontend scaffold uses a different style.
  Consolidate formatting deliberately and keep format churn separate.
- The backend lint script uses `--fix`. Add a read-only CI entry point and
  exclude generated Prisma sources from authored-source lint. The read-only
  baseline lint reports nine Prettier errors in generated files. Authored-source
  lint reports one unhandled bootstrap promise warning. The root test
  script uses `--if-present`, so CI should explicitly require each planned suite.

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
