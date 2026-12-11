# Implementation Tasks

| ID   | State    | Task                                                                                                            | Prerequisites  | Acceptance                 |
| ---- | -------- | --------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------- |
| T-01 | Complete | Enable explicit backend strict mode and implement Post, validation, repository port and use cases.              | SDD baseline   | AC-02, AC-03, AC-07        |
| T-02 | Complete | Implement Prisma lifecycle, repository mapping, ordering and atomic deletion. Run PostgreSQL integration tests. | T-01           | AC-01, AC-02, AC-03, AC-06 |
| T-03 | Complete | Wire posts module, REST DTOs, error mapping and Swagger. Run HTTP contract tests.                               | T-01, T-02     | AC-01, AC-02, AC-03, AC-07 |
| T-04 | Complete | Enable frontend strict mode and implement typed store, list lifecycle, mutation thunks and selector.            | T-03           | AC-04, AC-05, AC-07        |
| T-05 | Complete | Add Material UI form, filter, list, feedback and deletion confirmation. Test interactions.                      | T-04           | AC-02, AC-03, AC-04, AC-08 |
| T-06 | Complete | Run Playwright against real services and add GitHub Actions quality gates.                                      | T-03, T-05     | AC-05, AC-06, AC-07, AC-08 |
| T-07 | Complete | Review audit disposition and evaluate compatible dependency remediation in a separately authorized increment.   | Baseline audit | AC-09                      |
| T-08 | Complete | Build and verify the loopback-only Docker delivery stack and extend the quality workflow.                       | T-06, T-07     | AC-10                      |

The [acceptance matrix](acceptance-criteria.md) links these tasks to the
challenge requirements and test evidence.

## Backend verification

- T-01 passed the strict backend typecheck and BE-01 domain and application tests.
- T-02 passed DB-01 against PostgreSQL 17 with the tracked migration. A fresh
  connection read the persisted row, ordering was deterministic and concurrent
  deletion returned the row to one caller.
- T-03 passed HTTP-01 through HTTP-03. The compiled API also passed a temporary
  process smoke test covering all three methods, Swagger, persistence across
  process restart and connection release after SIGTERM.

See [backend validation](../../docs/TESTING.md#backend-validation) for commands.

## Frontend verification

- T-04 passed FE-01 and UI-02, including synchronous reservation of the
  initial GET, Strict Mode replay, rejection and genuine remount.
- T-05 passed UI-01 and browser checks for form validation, local filtering,
  cancellation, accessible focus and responsive layout.
- T-06 passed the four Chromium tests with the compiled backend and a
  separately migrated PostgreSQL database. QA-01 was added and its
  checks passed locally and in hosted runs [48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789) and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324). The second run succeeded in 5m 09s without visible warnings.

See [frontend validation](../../docs/TESTING.md#frontend-validation) for commands.

## Audit remediation

The [audit register](../../docs/AUDIT.md) records the verified remediation for
AUD-01, AUD-02 and AUD-04 through AUD-07. T-07 separately closed AUD-03. The
frontend and backend feature tasks retain their completed status.

T-07 verified both audit scopes, clean installs and the 91-test regression. See
[the security review](../../docs/SECURITY.md) for evidence and override removal.

## Delivery verification

- T-08 passed QA-03 locally with a fresh delivery volume. The migration gated
  startup, Nginx exposed the frontend and API on loopback, and an inserted
  record survived a backend and PostgreSQL restart. Chromium verified the
  request budget through Nginx. Hosted runs [48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789) and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324) succeeded.
