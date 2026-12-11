---
name: code-review
description: 'Review a proposed implementation or documentation diff for correctness and regressions.'
---

# Code Review

## When to use

Review a proposed implementation or documentation diff for correctness and regressions.

## Responsibility

Inspect boundaries, contract drift, test evidence and unintended changes.

## Read from the repository root

AGENTS.md, docs/REQUIREMENTS.md, docs/ARCHITECTURE.md and the feature acceptance criteria.

## Conventions

Report actionable findings by severity with file and line references.

## Workflow

Read the diff, trace changed behavior through callers, check the one-GET invariant and verify relevant evidence.

## Validation

`git status --short`, `git diff --check` and the relevant read-only checks in docs/TESTING.md.

## Restrictions

Keep a review request read-only unless fixes are requested.

## Completion

Report concrete findings and unverified behavior with traceable references.
