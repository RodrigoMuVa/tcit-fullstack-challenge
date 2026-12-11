# Testing Strategy

The backend, frontend and browser suites are implemented. The [acceptance matrix](../specs/001-post-management/acceptance-criteria.md)
maps their identifiers to requirements and tasks.

| ID      | Layer and runner                            | Evidence                                                                                                                                                                   |
| ------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BE-01   | Jest domain and application                 | Required fields, trimming and Unicode length boundaries. Use typed fake ports for success, missing deletes and propagated failures.                                        |
| DB-01   | Jest repository integration                 | Real PostgreSQL 17 and applied migrations. Verify ordering, generated UUID, persisted values through a fresh connection, atomic delete return and missing record behavior. |
| HTTP-01 | Jest and Supertest                          | GET 200, full array and empty array. Assert exact keys, UUID and ISO timestamp.                                                                                            |
| HTTP-02 | Jest and Supertest                          | POST 201 and full created row. Assert JSON content type and negative cases from the API contract.                                                                          |
| HTTP-03 | Jest and Supertest                          | DELETE 200 and full deleted row, malformed UUID 400 and missing UUID 404.                                                                                                  |
| FE-01   | Vitest with test store and mocked transport | Adapter reducers, successful and rejected thunks, duplicate initial dispatch, mutation payload handling and memoized local filtering.                                      |
| UI-01   | Vitest and React Testing Library            | Accessible form and filter, validation, confirmation/cancel, repeated submission protection and mutation feedback.                                                         |
| UI-02   | Vitest and React Testing Library            | Render under Strict Mode with a deferred GET, test replay during pending, rejection without refetch, and genuine unmount/remount with one GET per visit.                   |
| E2E-01  | Playwright with real API and PostgreSQL     | Complete workflow and exact network counts.                                                                                                                                |
| E2E-02  | Playwright with real API and PostgreSQL     | Create, restart API against the same database, load again and verify the post survives. Delete, reload and verify absence.                                                 |
| QA-01   | GitHub Actions                              | Read-only lint and formatting, explicit strict settings, type checks, test suites and builds.                                                                              |
| QA-02   | npm audits and dependency inventory         | Compare full and omit-dev findings, verify resolved paths and record remediation evidence.                                                                                 |

## E2E-01 — One list request through the workflow

1. Seed a distinct baseline post in the isolated database. Register a request
   listener before navigation and count browser requests by API origin, path and method.
2. Load the posts view. Wait for the baseline row and assert one `GET /api/posts`.
3. Create a uniquely named post. Wait for the 201 and assert the returned row appears.
4. Type a partial, differently cased name. Assert the matching row appears and
   the baseline row is hidden. Clear the filter and assert both reappear.
   Compare API request counts across both filter actions.
5. Confirm deletion. Wait for the 200 and assert the created row disappears.
   Verify final counts of exactly one list GET, one POST and one DELETE.
   Keep the listener active through the final UI assertion.

Verify genuine re-entry separately so its expected second GET does not alter
the workflow count. UI-02 uses React in development mode to verify Strict Mode
replay, including a response from an unmounted view arriving after a new view loads.

## Test isolation

Provision an empty PostgreSQL database named `tcit_challenge_test` for the
backend suites. Supply `TEST_DATABASE_URL` through the environment. Tests
require that explicit variable, check the database name in the URL, and verify
`current_database()` before serving test requests or cleaning fixtures. The
tests remove only their recorded post IDs. Run the suites serially against a
dedicated database. The browser suite uses a separate database.

For the local Compose service, create the test database once if it is absent.

```sh
docker compose exec -T postgres sh -c 'createdb -U "$POSTGRES_USER" tcit_challenge_test'
```

Set `TEST_DATABASE_URL` through your local secret tooling or CI environment. For
migration commands only, set `DATABASE_URL` explicitly to the same test URL.

```sh
: "${TEST_DATABASE_URL:?Set the dedicated test database URL first}"
node -e 'if (new URL(process.env.TEST_DATABASE_URL).pathname !== "/tcit_challenge_test") process.exit(1)' &&
  DATABASE_URL="$TEST_DATABASE_URL" npm run db:deploy &&
  DATABASE_URL="$TEST_DATABASE_URL" npm run db:status
```

## Backend validation

```sh
npm run db:validate
npm run db:generate
npm run lint -w backend
npm run format:check -w backend
npm run typecheck -w backend
npm run test -w backend -- --runInBand
npm run test:cov -w backend -- --runInBand
npm run test:integration -w backend -- --coverage
npm run build -w backend
```

`test:integration` runs DB-01 and the HTTP suite. For HTTP only, run
`npm run test:e2e -w backend`. The integration scripts enable Node VM modules
for Prisma's dynamic imports in Jest and run serially. Unit coverage is
scoped to the posts domain and application. Integration coverage includes
authored backend code and excludes the generated client.

The repository suite verifies persisted rows through a fresh connection,
deterministic order and concurrent delete behavior. The HTTP suite verifies
the posts survive closing and reopening the Nest application, validates exact
camelCase response shapes and checks Swagger routes and CORS.

## Backend verification results

The backend increment passed 16 unit tests, 4 repository integration tests
and 20 HTTP tests against PostgreSQL 17. Unit coverage for the domain and
application was 100% for statements, branches, functions and lines.
Integration coverage for authored backend code was 80.66% statements,
67.36% branches, 86.48% functions and 79.28% lines. The separate smoke test
of the compiled server verified Swagger, the three routes, persistence after
a process restart and release of the temporary backend's database connections
after SIGTERM.

## Frontend validation

```sh
npm run lint -w frontend
npm run format:check -w frontend
npm run typecheck -w frontend
npm run test -w frontend
npm run test:cov -w frontend
npm run build -w frontend
```

FE-01 and UI-01/UI-02 use Vitest with jsdom and React Testing Library.
The Strict Mode checks use the actual provider and a deferred transport
response. They assert one attempt per mounted view, a new attempt on genuine
remount, and a persistent error after rejection. The coverage report covers
authored frontend code excluding the entry point and tests.

### Browser suite

Use a dedicated PostgreSQL database named `tcit_challenge_e2e`. For local
Compose, create it once if it is absent.

```sh
docker compose exec -T postgres sh -c 'createdb -U "$POSTGRES_USER" tcit_challenge_e2e'
```

Inject its URL as `E2E_DATABASE_URL` and run from the root.

```sh
: "${E2E_DATABASE_URL:?Set the isolated Playwright database URL first}"
node -e 'if (new URL(process.env.E2E_DATABASE_URL).pathname !== "/tcit_challenge_e2e") process.exit(1)' &&
  DATABASE_URL="$E2E_DATABASE_URL" npm run db:deploy &&
  DATABASE_URL="$E2E_DATABASE_URL" npm run db:status
npm run db:generate
npm run build -w backend
npm exec -w frontend -- playwright install chromium --only-shell
npm run test:e2e -w frontend
```

Playwright builds the frontend with the test API URL into
`node_modules/.cache/posts-e2e` in the frontend workspace. Vite preview serves
that output on 4317 while a development server can continue on 5173. The test
runner starts the compiled API on 4300. The fixture
verifies the target URL and PostgreSQL's `current_database()` before
starting the API. It closes only the processes it owns and deletes its own
fixture IDs or uniquely named posts. Browser network assertions count only
requests from the page and exclude setup and SQL verification. E2E-02
restarts the API, reloads the page, and verifies persistence and deletion.
The browser suite also checks invalid input, cancellation, keyboard focus
and desktop/mobile layout. Screenshots are stored in
`apps/frontend/test-results/`. [Playwright web servers](https://playwright.dev/docs/test-webserver)

QA-01 defines GitHub Actions checks for both workspaces, isolated PostgreSQL
databases and Chromium. The browser output is uploaded as a workflow artifact.

### Frontend verification results

The frontend increment passed 22 Vitest tests and four Chromium tests against
real Vite, NestJS and PostgreSQL 17. Vitest coverage was 95.20% statements,
87.17% branches, 98.21% functions and 97.35% lines. E2E-01 recorded one list
GET, one POST and one DELETE during the workflow. Filtering and clearing
produced no API requests. E2E-02 recorded one GET for each actual view load.
The responsive check preserved content and actions at desktop, tablet and
mobile widths. Hosted workflow runs
[48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789)
and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324) succeeded. The second run completed in 5m 09s without visible warnings.

### Remediation verification

The increment passed 22 backend unit tests, 27 backend integration tests,
36 frontend tests and six Chromium tests. The two uncertain-mutation scenarios
forward the write to the real API and discard only its successful response.
They verify persistence directly and assert one browser GET before recovery
and one additional GET after the user explicitly reloads. The existing E2E-01
test retains its exact one GET, one POST and one DELETE assertion.

The responsive test checks computed borders of the name, description and
filter fields at 1440, 768 and 390 px. It records screenshots at those widths,
checks contrast of at least 3:1 in resting and focused states, and verifies that
focus changes border color and width. See the [audit register](AUDIT.md).

### Dependency remediation regression

A clean macOS installation with Node 24.15.0 and npm 11.12.1 passed the
91 existing tests with the T-07 lockfile. Backend unit coverage for posts
domain and application was 100% in all four metrics. Authored backend
integration coverage was 79.78% statements, 67.64% branches, 86.48% functions
and 78.40% lines. Frontend coverage was 92.14% statements, 86.82% branches,
96.61% functions and 94.21% lines. An isolated Nest CLI asset smoke test
verified Glob include and exclude behavior. Both hosted Linux workflow runs
succeeded. The second completed in 5m 09s without visible warnings.

## Docker delivery verification

QA-03 covers an isolated Compose project with a fresh volume and its own
loopback port. The checks cover PostgreSQL health, migration completion,
startup order, private database and API ports, production Swagger settings,
persistence after container restart and the same-origin Chromium workflow.
The browser check records one list GET, one POST and one DELETE with no
requests when applying or clearing the filter. An explicit reload adds one
GET. See the [Docker quick start](../README.md#run-with-docker).

The GitHub Actions delivery step validates Compose, builds the images, waits
for readiness, probes the UI and the empty Posts collection through Nginx,
and audits the backend runtime. The verified hosted runs
[48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789)
and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324) passed. The second completed in 5m 09s without visible warnings. The six existing Playwright tests continue to use their dedicated migrated PostgreSQL test database. The npm audit does not scan operating-system packages in container images. That image scan remains pending.
