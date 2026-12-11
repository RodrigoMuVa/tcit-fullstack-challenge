# Security and Dependency Review

## Audit snapshot

Both read-only npm audits completed against the registry on 2026-12-11. npm
returned exit code 1 for findings.

| Command                                         | Moderate | High | Total |
| ----------------------------------------------- | -------: | ---: | ----: |
| `npm audit --fetch-retries=0 --json`            |       19 |    3 |    22 |
| `npm audit --omit=dev --fetch-retries=0 --json` |        0 |    3 |     3 |

Counts include affected parent packages. The three high entries are
`effect`, `@prisma/config` and `prisma`. The advisory covers Effect through
3.22.0 and lists 3.22.1 as the first patched release.
[Effect advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw)

## Dependency paths and exposure

- The backend declares `prisma@7.10.1` as a direct development dependency.
  It requires `@prisma/config@7.10.1`, whose manifest pins `effect@3.20.0`.
  Both the lockfile and installed tree resolve that version despite the root
  override for 3.22.1. The current resolved state explains the finding. The
  historical install operation that left the override unapplied is unverified.
  Test npm's resolution of the existing lock entry separately from Prisma's
  exact pin before assuming a scoped override behaves differently.
  [Prisma issue](https://github.com/prisma/orm/issues/31125),
  [npm override rules](https://docs.npmjs.com/files/package.json/#overrides)
- Direct runtime dependencies include `@prisma/client`, the PostgreSQL adapter
  and `pg`. The client declares the Prisma CLI as an optional peer. The lock
  marks the CLI chain `devOptional` and `npm ls --omit=dev` still shows that
  path. This is evidence of dependency retention. Reachability from a deployed
  HTTP handler remains unverified.
- Moderate entries come from development tooling, notably Nest CLI and Jest
  through `glob` (13.0.6 and nested 10.5.0) and affected `minimatch` copies
  (10.2.6 and 9.0.9). The omit-dev audit reports zero moderate findings.
  [Glob cancellation](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4),
  [Glob expansion](https://github.com/advisories/GHSA-qxr8-q827-836c),
  [Glob ignore handling](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g),
  [Minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249),
  [Minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4)

## Remediation candidates

1. Prefer a supported Prisma release with a patched Effect dependency. Align
   CLI, client and adapter versions, and verify the Node floor, client
   generation, migration validation, build and PostgreSQL integration before
   adoption. A major upgrade needs its own compatibility assessment.
2. If an upstream update is unavailable, in an authorized isolated checkout
   verify whether npm can reconcile the existing root override and lockfile.
   Evaluate a narrowly scoped override for `@prisma/config` only if needed.
   It substitutes a version outside Prisma's exact pin. Verify install
   reproducibility, resolution paths, CLI configuration, migrations and both
   audit modes before accepting it.
3. For moderate findings, prefer supported parent upgrades in the CLI and
   test tooling. Check compatibility with Nest 11, Jest, Node and coverage.
   Retain the lockfile. Avoid forcing major versions of glob or minimatch
   across incompatible consumers.
4. Inspect the eventual runtime artifact independently from migration and
   build tooling. Document remaining exposure and keep findings visible
   until verified remediation. npm suggests Prisma 6.12.0 and a Nest CLI
   major update in the current audit. These require compatibility review
   with the selected stack.

The frontend increment added development-only test tooling. Both audits were
repeated after installation and returned the same counts above. Existing
resolved package versions and overrides were preserved.

## Application safeguards

Keep secrets in ignored environment files or deployment secret storage.
Avoid printing environment values, connection strings and raw database
errors. Validate input at the API edge and keep database writes in the typed
Prisma adapter. Use loopback binding locally, restrict database access in other
environments, and use an explicit frontend origin if cross-origin access is
enabled. Render post content as text. Use an isolated test database with
separate credentials.

The API defaults to a loopback listener. An explicitly published listener needs
network access controls. CORS controls browser cross-origin access and provides
no authentication. See [AUD-01 and AUD-03](AUDIT.md) for the listener regression and
the open dependency finding.
