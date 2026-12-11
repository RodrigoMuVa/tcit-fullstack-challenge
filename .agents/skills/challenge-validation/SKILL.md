---
name: challenge-validation
description: 'Assess an increment or release against the original TCIT challenge requirements.'
---

# Challenge Validation

## When to use

Assess an increment or release against the original TCIT challenge requirements.

## Responsibility

Own the requirements-to-acceptance evidence review and identify remaining gaps.

## Read from the repository root

docs/REQUIREMENTS.md, docs/TESTING.md and the feature spec, tasks and acceptance criteria.

## Conventions

Track mandatory requirements separately from project quality decisions.

## Workflow

Map each requirement to evidence, inspect the browser network counts and verify persistence with real PostgreSQL.

## Validation

Run required checks from docs/TESTING.md and E2E-01/E2E-02 when available.

## Restrictions

Keep original scope and report skipped or blocked tests explicitly.

## Completion

Each requirement has evidence or a specific remaining gap.
