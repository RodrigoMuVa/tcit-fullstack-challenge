# ADR 003 — Prisma and PostgreSQL

Status: accepted for implementation.

## Context

The challenge mandates PostgreSQL and the initial migration uses Prisma.

## Decision

Use Prisma 7 with the PostgreSQL driver adapter and tracked migrations. Isolate ORM types in infrastructure.

## Alternatives considered

Direct pg queries or a different ORM.

## Consequences

Typed persistence and migration history come with client generation and version alignment. Track CLI dependency findings in [Security](../SECURITY.md).
