---
name: frontend-development
description: 'Build or revise React and Material UI interactions in the posts view.'
---

# Frontend Development

## When to use

Build or revise React and Material UI interactions in the posts view.

## Responsibility

Own the form, filter controls, list, dialog and visible feedback.

## Read from the repository root

docs/ARCHITECTURE.md, docs/API.md and the feature acceptance criteria.

## Conventions

Keep form input in the view and post entities in Redux. Use typed hooks and accessible labels.

## Workflow

Build the feature interactions, check keyboard and narrow-screen behavior, then exercise loading, empty, success and error states.

## Validation

`npm run lint -w frontend`, `npm run build -w frontend` and the frontend suite when configured.

## Restrictions

Keep filter and mutation handlers free of list requests.

## Completion

The form, local filter, list and confirmation work with observable feedback.
