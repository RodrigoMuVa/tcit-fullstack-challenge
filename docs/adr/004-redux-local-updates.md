# ADR 004 — Redux Toolkit and local updates

Status: accepted for implementation.

## Context

The challenge mandates Redux and one list request per view load.

## Decision

Normalize entities with createEntityAdapter, use createAsyncThunk for API calls and derive local filtering with createSelector. Apply the server-returned post or deleted ID.

## Alternatives considered

Component-owned lists, optimistic writes or query invalidation.

## Consequences

Server responses reconcile the snapshot without another GET. External changes become visible on the next view load.
