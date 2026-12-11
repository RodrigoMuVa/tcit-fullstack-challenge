# Testing Strategy

Feature tests are planned. The [acceptance matrix](../specs/001-post-management/acceptance-criteria.md)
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

Provision a dedicated PostgreSQL database for integration and browser tests.
Supply its connection string through environment injection, apply tracked
migrations with `npm run db:deploy` and assert the target is the intended test
database before cleanup. Isolate workers by database or run DB suites serially.
Use fixture IDs for deterministic cleanup and unique names per scenario. Reuse
the production app's HTTP setup for endpoint tests. Mock the API transport only
in frontend unit and component tests.

## Available scaffold checks

```sh
npm run build
npm run lint -w frontend
(cd apps/backend && ../../node_modules/.bin/eslint '{src,apps,libs,test}/**/*.ts' --ignore-pattern src/generated/prisma/)
./node_modules/.bin/tsc --noEmit --incremental false -p apps/backend/tsconfig.build.json
npm run test -w backend -- --runInBand
npm run test:e2e -w backend -- --runInBand
npm run db:validate
npm run db:status
```

The frontend build includes `tsc -b`. Add explicit Vitest and Playwright
scripts when those suites are introduced.
