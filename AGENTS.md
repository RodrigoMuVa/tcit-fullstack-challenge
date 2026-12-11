# TCIT Full Stack Challenge

## Project Overview

Build a production-quality post management application
for the TCIT Cloud Solutions technical challenge.

## Technology Stack

- Frontend: React, TypeScript, Vite
- State management: Redux Toolkit
- UI: Material UI
- Backend: Node.js, NestJS, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- API documentation: OpenAPI / Swagger
- Testing: Jest, Vitest, React Testing Library, Playwright
- Infrastructure: Docker Compose
- CI/CD: GitHub Actions
- Package manager: npm workspaces

## Mandatory Business Requirements

- Create posts.
- Delete posts.
- List all posts.
- Filter posts locally by name.
- Every post must contain a name and description.
- The creation endpoint must return the created post.
- The deletion endpoint must return the deleted post.
- The list endpoint must return all posts.
- Use PostgreSQL for persistence.
- Use camelCase for JavaScript, TypeScript and JSON.

## Critical State Management Rule

The complete posts list must be requested only once
per view load.

- Fetch posts when the view is initially loaded.
- After creation, update Redux using the API response.
- After deletion, remove the returned post from Redux.
- Filtering must be performed locally using selectors.
- Never refetch the complete list after mutations.
- Prevent duplicate requests caused by React Strict Mode.
- Do not use polling or automatic background refetching.

## Architecture

- Use feature-based architecture in the frontend.
- Use a lightweight hexagonal architecture in the backend.
- Separate domain, application, infrastructure and presentation.
- Keep business logic independent of frameworks.
- Use dependency injection.
- Avoid unnecessary abstractions and overengineering.

## Code Standards

- Enable TypeScript strict mode.
- Avoid any unless explicitly justified.
- Follow SOLID principles where appropriate.
- Prefer small, focused functions and components.
- Use descriptive names.
- Avoid duplicated logic.
- Validate all external input.
- Never expose sensitive information.
- Never commit secrets or credentials.
- Use consistent error handling.

## API Standards

- GET /api/posts returns 200.
- POST /api/posts returns 201 and the created post.
- DELETE /api/posts/:id returns 200 and the deleted post.
- Invalid input returns 400.
- Nonexistent resources return 404.

## Testing Requirements

- Test domain and application logic.
- Test API endpoints and validation.
- Test Redux reducers, thunks and selectors.
- Test frontend components and user interactions.
- Include end-to-end tests for the main workflow.
- Verify the single GET request requirement.
- Verify persistence using PostgreSQL.
- Never fabricate test results.

## Development Workflow

1. Read the requirements and specifications.
2. Review existing code before making changes.
3. Propose a minimal implementation plan.
4. Implement the smallest complete increment.
5. Add or update automated tests.
6. Run lint, type checking, tests and build.
7. Update documentation.
8. Report actual results and remaining issues.

## Agent Restrictions

- Do not introduce dependencies without justification.
- Do not modify unrelated files.
- Do not bypass failing tests.
- Do not disable TypeScript or lint rules to hide errors.
- Do not commit or push changes without explicit approval.
- Do not expose environment variables or secrets.
- Do not modify mandatory challenge requirements.

## Documentation

The original challenge requirements take precedence
over implementation preferences.

Keep README, architecture documentation, API contracts
and feature specifications synchronized with the code.

All implementation decisions must be understandable
and explainable during a technical interview.

## Specification and Skills

Start with [requirements](docs/REQUIREMENTS.md) and the feature
[specification](specs/001-post-management/spec.md). Follow the
[implementation plan](specs/001-post-management/plan.md) and record evidence
against the [task list](specs/001-post-management/tasks.md) and
[acceptance criteria](specs/001-post-management/acceptance-criteria.md).
Use the relevant project skill under `.agents/skills/`. See
[development guidance](docs/DEVELOPMENT.md) for shared discovery and commands.

Treat the original challenge requirements as authoritative. Keep proposed
implementation decisions and verified repository behavior clearly identified.
