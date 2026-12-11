# Software Architecture

## Overview

The project uses an npm workspaces monorepo.

## Frontend

React with TypeScript and Redux Toolkit.

- Feature-based organization.
- Normalized Redux state using createEntityAdapter.
- Async operations using createAsyncThunk.
- Memoized selectors using createSelector.
- Material UI for accessible and responsive components.

## Backend

NestJS with lightweight hexagonal architecture.

- Domain: entities and repository contracts.
- Application: business use cases.
- Infrastructure: Prisma and PostgreSQL adapters.
- Presentation: REST controllers and DTO validation.

## Database

PostgreSQL with Prisma ORM.

Post fields:

- id: UUID.
- name: string.
- description: string.
- createdAt: timestamp.

## State Synchronization

The API is the source of truth for persisted data.

Redux stores the current view snapshot.

Creation and deletion responses update the local store
without refetching the complete collection.

## Infrastructure

Docker Compose provides the local database environment.

GitHub Actions will validate code quality and tests.

## Design Principles

Prefer simplicity, maintainability, testability,
explicit dependencies and clear boundaries.
