---
name: backend-development
description: 'Implement or revise NestJS posts endpoints, domain rules or use cases.'
---

# Backend Development

## When to use

Implement or revise NestJS posts endpoints, domain rules or use cases.

## Responsibility

Own the repository port, create/delete/list use cases and HTTP mapping.

## Read from the repository root

docs/ARCHITECTURE.md, docs/API.md and the feature acceptance criteria.

## Conventions

Keep domain and application in plain TypeScript. Use dependency injection at the Nest composition boundary.

## Workflow

Implement the use case against the port, wire the adapter and controller, then verify success and error responses with Supertest.

## Validation

`npm run test -w backend -- --runInBand`, `npm run test:e2e -w backend -- --runInBand` and `npm run build -w backend`

## Restrictions

Keep scope to the three endpoints and preserve the schema unless a separate change authorizes it.

## Completion

Contract cases pass and Swagger reflects the DTOs and status codes.
