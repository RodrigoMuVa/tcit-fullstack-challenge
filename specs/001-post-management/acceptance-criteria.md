# Acceptance Criteria

| ID    | Requirement                                                          | Task                   | Observable result                                                                                                                                                                                    | Test evidence                |
| ----- | -------------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| AC-01 | FR-001, TR-005, TR-006                                               | T-02, T-03             | GET returns 200 and all posts in contract order, or an empty JSON array. Fields match the documented camelCase JSON contract.                                                                        | HTTP-01, DB-01               |
| AC-02 | FR-002, FR-005, FR-007                                               | T-01, T-02, T-03, T-05 | Valid form input creates a stored post. POST returns 201 and the full row. Missing, blank, non-string, unknown and too-long values return 400.                                                       | BE-01, HTTP-02, DB-01, UI-01 |
| AC-03 | FR-003, FR-006                                                       | T-01, T-02, T-03, T-05 | Confirmed deletion returns 200 and the full deleted row. Invalid UUID returns 400. Missing or already deleted UUID returns 404. Cancelling sends no request.                                         | BE-01, HTTP-03, DB-01, UI-01 |
| AC-04 | FR-004, FR-007, TR-002                                               | T-04, T-05             | Name matching is case-insensitive and partial. Clearing restores the collection. Filtering sends zero HTTP requests.                                                                                 | FE-01, UI-01, E2E-01         |
| AC-05 | TR-007                                                               | T-04, T-06             | Every genuine view load attempts exactly one GET. Strict Mode replay and failures cause no extra GET. Mutation responses update Redux without another GET. Genuine re-entry makes one fresh request. | FE-01, UI-02, E2E-01         |
| AC-06 | TR-004                                                               | T-02, T-06             | Created records are visible through a fresh DB connection, remain after an API restart and are absent after deletion.                                                                                | DB-01, E2E-02                |
| AC-07 | TR-001, TR-002, TR-003, TR-005, TR-006 and project quality decisions | T-01, T-03, T-04, T-06 | The React/Redux and Node.js workspaces build under explicit strict settings. Swagger and integration tests reflect the REST contract.                                                                | HTTP-01–03, QA-01            |
| AC-08 | Project UX decisions                                                 | T-05, T-06             | Keyboard users can complete the workflow. Loading, empty, no-match, rejection and success states are distinguishable, including on a narrow viewport.                                                | UI-01, UI-02, E2E-01         |
| AC-09 | Project dependency review                                            | T-07                   | Record full and omit-dev findings, dependency paths, mitigation decision and evidence for any authorized resolution change.                                                                          | QA-02                        |
| AC-10 | Project delivery decisions                                           | T-08                   | One command builds the stack from the lockfile. A successful migration gates the API. Nginx serves the UI and API on loopback, and records survive container restart.                                | QA-03                        |

See [testing strategy](../../docs/TESTING.md) for implementation and execution
details. FE-01 and UI-01/UI-02 verify the view behavior for AC-02 through
AC-05 and AC-08. E2E-01 records exactly one list GET, one POST and one DELETE
and no filter requests. E2E-02 verifies a new GET per real load and
persistence after API restart. Backend suites verify the wire contract,
including invalid requests and UUIDs. QA-01 passed locally across both
workspaces. Hosted runs [48845616789](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48845616789) and [48846960324](https://github.com/RodrigoMuVa/tcit-fullstack-challenge/actions/runs/48846960324) succeeded. Dependency remediation evidence is recorded under AC-09 and T-07.

The [audit regressions](../../docs/AUDIT.md) extend AC-02 and AC-03 with
unconfirmed mutation recovery, AC-04 with literal Unicode matching, AC-05
with late Strict Mode remount responses and explicit reload counts, and AC-08
with computed control contrast. AC-09 passed with both audit scopes at zero, a verified installed tree and a clean-install regression. See [Security](../../docs/SECURITY.md).
