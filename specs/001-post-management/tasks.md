# Implementation Tasks

| ID   | State   | Task                                                                                                            | Prerequisites  | Acceptance                 |
| ---- | ------- | --------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------- |
| T-01 | Pending | Enable explicit backend strict mode and implement Post, validation, repository port and use cases.              | SDD baseline   | AC-02, AC-03, AC-07        |
| T-02 | Pending | Implement Prisma lifecycle, repository mapping, ordering and atomic deletion. Run PostgreSQL integration tests. | T-01           | AC-01, AC-02, AC-03, AC-06 |
| T-03 | Pending | Wire posts module, REST DTOs, error mapping and Swagger. Run HTTP contract tests.                               | T-01, T-02     | AC-01, AC-02, AC-03, AC-07 |
| T-04 | Pending | Enable frontend strict mode and implement typed store, list lifecycle, mutation thunks and selector.            | T-03           | AC-04, AC-05, AC-07        |
| T-05 | Pending | Add Material UI form, filter, list, feedback and deletion confirmation. Test interactions.                      | T-04           | AC-02, AC-03, AC-04, AC-08 |
| T-06 | Pending | Run Playwright against real services and add GitHub Actions quality gates.                                      | T-03, T-05     | AC-05, AC-06, AC-07, AC-08 |
| T-07 | Pending | Review audit disposition and evaluate compatible dependency remediation in a separately authorized increment.   | Baseline audit | AC-09                      |

The [acceptance matrix](acceptance-criteria.md) links these tasks to the
challenge requirements and planned tests.
