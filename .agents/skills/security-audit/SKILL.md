---
name: security-audit
description: 'Review dependency advisories, configuration exposure or input validation.'
---

# Security Audit

## When to use

Review dependency advisories, configuration exposure or input validation.

## Responsibility

Classify direct, transitive, tooling and runtime paths and document remediation choices.

## Read from the repository root

docs/SECURITY.md, docs/API.md and docs/DEVELOPMENT.md.

## Conventions

Compare manifests, lockfile and installed tree. Treat package retention and runtime reachability as separate evidence.

## Workflow

Run both audits, explain each relevant path and verify advisory ranges before proposing a compatible update.

## Validation

`npm audit --json`, `npm audit --omit=dev --json` and `npm explain <package>`.

## Restrictions

Keep secrets out of output. Keep dependency changes within explicit scope and avoid forced fixes.

## Completion

Record findings, exposure, open questions and verification criteria for remediation.
