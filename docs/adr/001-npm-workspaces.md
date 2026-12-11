# ADR 001 — npm workspaces

Status: accepted for implementation.

## Context

The React and Nest apps share a delivery workflow and use npm.

## Decision

Use a single npm workspaces repository with one root lockfile and app-owned scripts.

## Alternatives considered

Separate repositories or a monorepo orchestration framework.

## Consequences

Cross-app changes can be reviewed together. Install from the root and keep shared tooling decisions explicit.
