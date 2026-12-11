# ADR 002 — Lightweight hexagonal NestJS backend

Status: accepted for implementation.

## Context

Posts require business rules, storage and HTTP delivery.

## Decision

Use plain domain and use-case code, a repository port and Nest factories at the composition boundary.

## Alternatives considered

Controller-to-Prisma CRUD or layered abstractions for every class.

## Consequences

Use cases can run with a fake port. The repository and HTTP edges require explicit mapping.
