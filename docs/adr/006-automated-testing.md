# ADR 006 — Layered automated testing

Status: accepted for implementation.

## Context

Correctness spans use cases, JSON contracts, database persistence and browser request counts.

## Decision

Use Jest, Supertest, Vitest, React Testing Library and Playwright as described in [Testing](../TESTING.md). Run DB and browser tests against isolated PostgreSQL.

## Alternatives considered

E2E-only tests or a fully mocked persistence stack.

## Consequences

Fast unit tests localize failures. Integration and browser suites require migrated test infrastructure.
