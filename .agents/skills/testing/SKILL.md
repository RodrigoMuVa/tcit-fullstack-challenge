---
name: testing
description: 'Design, run or maintain post management checks at any test layer.'
---

# Testing

## When to use

Design, run or maintain post management checks at any test layer.

## Responsibility

Own the planned test IDs, isolated fixtures and actual execution evidence.

## Read from the repository root

docs/TESTING.md and specs/001-post-management/acceptance-criteria.md.

## Conventions

Use real PostgreSQL in DB/browser suites and observable assertions in UI tests.

## Workflow

Identify the acceptance criterion, choose the closest test layer, run the focused suite and report failures with commands.

## Validation

Run the applicable commands in docs/TESTING.md, including `npm run test -w backend -- --runInBand` for backend units.

## Restrictions

Keep fixtures out of development databases and distinguish scaffold results from feature evidence.

## Completion

Each targeted criterion has observed evidence or a named verification gap.
