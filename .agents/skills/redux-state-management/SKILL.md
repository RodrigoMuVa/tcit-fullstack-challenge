---
name: redux-state-management
description: 'Implement or review the posts Redux store, selectors, thunks or view lifetime.'
---

# Redux State Management

## When to use

Implement or review the posts Redux store, selectors, thunks or view lifetime.

## Responsibility

Own normalized entities, audit API triggers and verify response-driven mutations.

## Read from the repository root

docs/ARCHITECTURE.md, docs/adr/005-single-view-load.md and docs/TESTING.md.

## Conventions

Use createEntityAdapter, createAsyncThunk and createSelector with typed hooks.

## Workflow

Claim the list attempt in the thunk condition, reconcile fulfilled mutation payloads and test pending, replay, failure and genuine re-entry.

## Validation

`npm run build -w frontend` and the frontend FE-01 and UI-02 suites when configured.

## Restrictions

Keep each list attempt tied to one view instance. Exclude polling and automatic retries.

## Completion

Tests prove one GET per visit and zero additional GETs from filtering or mutations.
