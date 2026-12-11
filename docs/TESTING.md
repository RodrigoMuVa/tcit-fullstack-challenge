# Testing Strategy

BE-01, DB-01 and HTTP-01 through HTTP-03 are implemented. Frontend, browser
and CI checks are planned. The [acceptance matrix](../specs/001-post-management/acceptance-criteria.md)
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
the workflow count. Use an actual runtime Strict Mode test in UI-02 because
production builds do not perform the development replay.

## Test isolation

Provision an empty PostgreSQL database named `tcit_challenge_test` for the
backend suites. Supply `TEST_DATABASE_URL` through the environment. Tests
require that explicit variable, check the database name in the URL, and verify
`current_database()` before serving test requests or cleaning fixtures. The
tests remove only their recorded post IDs. Run the suites serially against a
dedicated database. Browser tests should also use an isolated database once
implemented.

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
