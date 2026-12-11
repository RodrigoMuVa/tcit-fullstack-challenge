# ADR 005 — Single initial request per view

Status: accepted for implementation.

## Context

React Strict Mode replays effects while each genuine view visit needs fresh data.

## Decision

Scope the Redux store to the posts view and claim the single attempt in the list thunk condition using synchronous pending state.

## Alternatives considered

A module-level flag, cleanup-based reset or an application-lifetime loaded flag.

## Consequences

Replay and rejected requests retain the attempt. A genuine remount creates a new store. Store construction stays free of side effects.
