# TCIT Full Stack Challenge · Post Manager

[![Quality checks](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/workflows/quality.yml/badge.svg)](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/workflows/quality.yml) [![Tests](https://img.shields.io/badge/tests-91%20passed-brightgreen)](#verification) [![npm audit](https://img.shields.io/badge/npm%20audit-0%20findings-brightgreen)](docs/SECURITY.md) [![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](#architecture) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](#architecture) [![Docker](https://img.shields.io/badge/Docker-verified-2496ED?logo=docker&logoColor=white)](#verification) [![Frontend line coverage](https://img.shields.io/badge/frontend%20line%20coverage-94.21%25-blue)](docs/TESTING.md#dependency-remediation-regression) [![Domain and application unit coverage](https://img.shields.io/badge/domain%20%2B%20application%20unit%20coverage-100%25-brightgreen)](docs/TESTING.md#dependency-remediation-regression) [![Architecture](https://img.shields.io/badge/architecture-hexagonal-6B8E23)](docs/ARCHITECTURE.md) [![Methodology](https://img.shields.io/badge/methodology-SDD-7057ff)](specs/001-post-management/) [![AI-assisted development](https://img.shields.io/badge/AI--assisted%20development-OpenAI%20Codex-412991?logo=openai&logoColor=white)](AGENTS.md)

The CI badge reflects the latest GitHub Actions workflow state. The other badges summarize static project properties and recorded results. Both verified workflow runs completed successfully: [48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789) and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324). The latter completed in 5m 09s with no visible warnings.
A Spanish-language application for creating, listing, filtering and deleting
posts. Each post has a name and description. The challenge requires React,
Redux, a Node.js JSON API with camelCase fields, PostgreSQL persistence and a
single list GET per view load. Create and delete return the affected record.

## Run with Docker

From the repository root, with Docker Compose v2 and `openssl` installed:

```sh
./scripts/delivery-up.sh
```

Open [Post Manager](http://localhost:8080). The API is available at
[localhost:8080/api/posts](http://localhost:8080/api/posts). The first run builds
the images, initializes the delivery database and applies the tracked migration.
The script creates a local, Git-ignored `.env.delivery` with a generated database
password. Keep that file alongside the delivery volume. See the
[development guide](docs/DEVELOPMENT.md#docker-delivery) for ports and shutdown.

## Run locally

Use Node.js 24.15.0 and npm 11.21.3. On a fresh checkout, copy the environment
template and configure local values before starting:

```sh
cp .env.example .env
npm ci
npm run db:up
npm run db:deploy
npm run db:generate
NODE_ENV=development npm run dev
```

Open [Vite](http://localhost:5173). NestJS serves the API on port 3000 and
[Swagger UI](http://localhost:3000/api/docs) in development. The delivery build
runs with Swagger disabled.

## Architecture

React 19, Redux Toolkit, Material UI and Axios run in the Vite-built frontend.
NestJS 11 implements lightweight hexagonal boundaries and uses Prisma 7 with
PostgreSQL 17. npm workspaces share the root lockfile.

```mermaid
flowchart LR
    Browser["React and Redux"] -->|"same-origin /api"| Nginx
    Nginx --> NestJS["NestJS and Prisma Client"]
    NestJS --> PostgreSQL
    Migration["Prisma migrate deploy"] --> PostgreSQL
    Migration -.->|"must succeed before startup"| NestJS
```

| Path                 | Contents                                   |
| -------------------- | ------------------------------------------ |
| `apps/frontend`      | React feature, Redux state and browser E2E |
| `apps/backend`       | API, use cases, repository and migrations  |
| `docs/` and `specs/` | Architecture, ADRs and SDD traceability    |
| `.github/workflows/` | Quality gates and Docker delivery checks   |

## REST contract

| Request                 | Success | Response                            |
| ----------------------- | ------- | ----------------------------------- |
| `GET /api/posts`        | 200     | All posts, newest first, then by ID |
| `POST /api/posts`       | 201     | Created post with generated ID      |
| `DELETE /api/posts/:id` | 200     | Deleted post                        |

POST accepts `{ "name": "...", "description": "..." }`. A post response contains
`id`, `name`, `description` and `createdAt`. Invalid input returns 400 and
deleting a missing post returns 404. See the [full API contract](docs/API.md).

A Redux store belongs to one view lifecycle. Its initial thunk reserves the
GET synchronously, so React Strict Mode replay cannot dispatch another request.
POST and DELETE responses update the entity collection directly. Filtering
and clearing the filter run against that collection in a local selector.
A new view or explicit reload starts another cycle.

## Verification

```sh
npm run test -w backend
npm run test -w frontend
npm run test:integration -w backend
npm run test:e2e -w frontend
```

Integration and browser tests require separate migrated PostgreSQL databases.
See [testing setup](docs/TESTING.md) before running them. The delivery increment
passed 91 regression tests on the development host, including 27 PostgreSQL/API
integration tests and six Chromium E2E tests. GitHub Actions contains the quality
and delivery checks. Both verified runs passed, with 91 automated tests, zero
findings in `npm audit` and `npm audit --omit=dev`, and Docker delivery verified
locally and in GitHub Actions. Clean installation was verified on macOS and
Linux. A full operating-system and base-image vulnerability scan is still pending.

![Post Manager on desktop](docs/images/post-manager-desktop.png)

![Post Manager on mobile](docs/images/post-manager-mobile.png)

## Delivery and development decisions

Docker delivery, health checks, migration gating, handling of uncertain
mutation outcomes and responsive accessibility improvements are project
decisions. The delivery stack exposes only Nginx on loopback and is intended
for local evaluation. See [security and limitations](docs/SECURITY.md),
[architecture](docs/ARCHITECTURE.md) and the [ADRs](docs/adr/).

OpenAI Codex assisted implementation and review. [AGENTS.md](AGENTS.md),
the [project Skills](.agents/skills/), the [SDD package](specs/001-post-management/)
and ADRs capture the instructions, acceptance criteria and decision history.
