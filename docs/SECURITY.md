# Security and Dependency Review

## T-07 audit snapshot

The npm registry audit was repeated before and after remediation on 2026-12-11.
The initial audit exited 1 for findings. The final audit exited 0 in both modes.

| Audit scope                                  |                   Before | After |
| -------------------------------------------- | -----------------------: | ----: |
| Full installation                            | 22 (19 moderate, 3 high) |     0 |
| Omit development dependencies                |                   3 high |     0 |
| Distinct advisories in the full installation |                        6 |     0 |

npm counts affected consumers as separate entries. Effect is the source of
the three high entries, which also include `@prisma/config` and `prisma`.
Glob and Minimatch are the sources of the moderate entries through
development tooling, including Nest CLI and Jest coverage.

| Package   | Advisory                                                                                                                                                                                                                     | Remediation                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Effect    | [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw)                                                                                                                                                     | 3.20.0 → 3.22.1 under `@prisma/config@7.10.1`        |
| Glob      | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | 13.0.6 and 10.5.0 → 14.0.9 for the affected branches |
| Minimatch | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)                                                                           | Affected 9.0.9 and 10.2.6 copies replaced by 11.0.12 |

## Resolution and compatibility

The registry offered Prisma 7.10.1 as the newest compatible stable release
at the time of verification. Its config package still pins Effect 3.20.0.
Prisma CLI, client and adapter remain on 7.10.1. There was also no newer
release of Nest CLI 11 or Jest 30 available to replace all affected paths
within the declared ranges. Glob 13.0.7 only fixes the cancellation advisory.
Glob 14.0.9 uses Minimatch 11 and supports Node 24. It was checked against
Nest CLI asset discovery and Jest coverage. The backend tooling that uses
Minimatch 3.1.5 retains that version. The existing 11.0.12 branches in
ESLint 10 and TypeScript ESLint remain on the same version.
[Prisma tracking issue](https://github.com/prisma/orm/issues/31125),
[npm overrides](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#overrides),
[Glob release history](https://github.com/isaacs/node-glob/blob/main/changelog.md)

| Experiment in isolated copies                                                                            | Observed result                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing global Effect override with npm 11.12.1, `npm install --package-lock-only` and targeted updates | Kept Effect 3.20.0.                                                                                                                                                                                                                                                                                                                                           |
| Scoped Effect override with the existing lockfile and npm 11.12.1                                        | Install and targeted update also kept Effect 3.20.0. The manifest alone did not reconcile the lock.                                                                                                                                                                                                                                                           |
| Scoped overrides and a fresh lock in a temporary copy                                                    | Resolved the patches and audited cleanly. Rejected for delivery because it changed 165 versioned lockfile paths, including unrelated updates and relocation.                                                                                                                                                                                                  |
| Targeted update with npm 11.21.3                                                                         | Resolved Effect 3.22.1 and Glob 14.0.9 but initially retained the nested Glob 10 in the coverage branch.                                                                                                                                                                                                                                                      |
| Selected staged update with npm 11.21.3                                                                  | In a temporary copy, npm pruned the Jest and ts-jest branch. The original backend manifest was restored, and npm rebuilt the branch with a targeted update. The obsolete Glob 10 tree was removed. Comparing the lockfiles showed 33 versioned path changes, with no other resolved version upgrades outside the patched branches and Node typings alignment. |

The historical lockfile retention is reproducible, but the exact resolver
condition behind the earlier behavior remains unconfirmed. npm 11.12.1
installed the final lockfile with `npm ci`. Its `npm ls` can show the
superseded constraints as `invalid` in workspaces. npm 11.21.3 resolves the
same installed tree as `overridden` and reports the parent of Effect. Use
npm 11.21.3 for override maintenance and tree inspection.
[npm workspace override diagnostic issue](https://github.com/npm/cli/issues/9514)

## Production exposure and override removal

A separate, clean `npm ci --omit=dev` retained the patched Prisma CLI chain.
The runtime Prisma client has an optional peer on the CLI and the lockfile
marks that chain `devOptional`. The production-only installation resolved
Effect 3.22.1, had no Glob package at the audited root path, and reported zero
findings. This does not establish the HTTP reachability of the former Effect
advisory or the contents of a future production image.

Use a multi-stage image that builds and generates Prisma separately from the
runtime stage, and run migrations as an explicit deployment step. Inspect and
audit the actual runtime artifact. Do not assume that omitting dev dependencies
removes an optional peer. In CI, keep installing from the lockfile and use the
newer npm 11 diagnostic when reviewing overrides.

Remove the Effect override when a supported stable Prisma release resolves at
least 3.22.1. Remove the Glob and Minimatch overrides when supported versions
of their consumers ship compatible patched trees. For either removal, verify
both audits, run a clean install, inspect the installed tree and rerun Prisma,
Nest CLI, coverage and browser checks. The observed zero count is a registry
snapshot. Temporary overrides still cross upstream constraints and require
review on dependency changes.

## Application safeguards

Keep secrets outside tracked files and error responses. Render posts as text,
keep database writes in the typed Prisma adapter, and use separate test
databases. The API defaults to loopback. An explicitly published listener needs
network access controls. CORS controls browser cross-origin access and provides
no authentication. See [the audit register](AUDIT.md) for the listener regression.

## Docker delivery boundary

The delivery profile is for local evaluation. Only Nginx binds a host port
(`127.0.0.1:8080` by default). The API listener uses `0.0.0.0` inside Docker and
the existing loopback default outside Docker. NestJS and Nginx processes run
as unprivileged users. Swagger is disabled in production. The build context
allowlist excludes local environment files and host dependencies. The stack
uses a generated local database password and shares its database role between
the API and the migrator. Public deployment would require a separate access
and TLS design.

The backend image installs the root lockfile with `npm ci --omit=dev` for its
available workspace. In the running image, `npm audit --omit=dev --workspace=backend`
reported zero findings. Prisma CLI remains installed through the optional peer
of `@prisma/client` and brings Prisma Studio's React peer. Effect resolved to
3.22.1. The API starts from compiled JavaScript and neither runs migrations nor
serves Studio. Jest, Vite and the Nest CLI were absent.

The npm result covers the production dependency graph. Docker Scout 1.18.3
required Docker Hub authentication before scanning the local backend image.
OS and base-image vulnerability findings are therefore unverified.
