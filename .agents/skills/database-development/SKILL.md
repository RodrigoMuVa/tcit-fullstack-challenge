---
name: database-development
description: 'Implement or verify Prisma persistence, connection lifecycle or authorized migrations.'
---

# Database Development

## When to use

Implement or verify Prisma persistence, connection lifecycle or authorized migrations.

## Responsibility

Own the Post repository adapter, row mapping and PostgreSQL integration checks.

## Read from the repository root

docs/ARCHITECTURE.md, docs/DEVELOPMENT.md and docs/TESTING.md.

## Conventions

Keep generated types inside infrastructure. Use the existing UUID and PostgreSQL field definitions.

## Workflow

Verify the target database, check migration status, test write/read/delete with isolated fixtures and verify deleted row mapping.

## Validation

`npm run db:validate`, `npm run db:status` and DB-01 once configured.

## Restrictions

Preserve migration history and use dedicated test databases for fixture cleanup.

## Completion

The adapter passes persistence and missing-row checks against migrated PostgreSQL.
