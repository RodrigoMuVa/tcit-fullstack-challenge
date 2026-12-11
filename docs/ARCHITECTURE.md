# Software Architecture

See [development](DEVELOPMENT.md) for the current baseline and [decision records](adr) for trade-offs.

## Backend

The posts feature lives under `apps/backend/src/posts/`.

| Layer          | Responsibility                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Domain         | Post type, field invariants, repository port and framework-independent errors                     |
| Application    | `CreatePostUseCase`, `DeletePostUseCase`, `ListPostsUseCase` with constructor-injected repository |
| Infrastructure | Prisma service, PostgreSQL adapter and mapping between database rows and domain posts             |
| Presentation   | Nest controller, request and response DTOs, validation, HTTP error translation and Swagger        |

The backend uses a plain TypeScript repository port with `create(input): Promise<Post>`, `deleteById(id): Promise<Post \| null>` and `list(): Promise<Post[]>`. Use cases expose `execute` with the corresponding input and result. Creation trims and validates fields before writing. Deletion maps a missing row to a typed application-facing error. List returns all rows ordered by `createdAt` descending and then `id` ascending.

Framework imports live at the edges. `PostsModule` wires the repository token and use-case factories. `PrismaModule` provides a single `PrismaService` with the PostgreSQL driver adapter, a startup connection check and shutdown after the HTTP server closes. One delete operation returns the row. The adapter maps Prisma `P2025` to a port-level null result, the use case raises `PostNotFoundError` and the HTTP filter returns 404. Unexpected errors become a generic 500.

Bootstrap and HTTP tests share `configureHttp`, which applies the `api` prefix, JSON parser, CORS, DTO validation and the error envelope. The controller validates UUID path parameters. OpenAPI is generated from controller and DTO metadata. The [API contract](API.md) defines the public shape.

## Frontend

The posts feature lives under `apps/frontend/src/features/posts/`. The app layer owns the store factory, typed hooks, Axios instance and Material UI theme. The feature owns its service, thunks, slice, selectors, page and components. The page keeps filter text, the confirmation target ID and notifications in local state. The form keeps its unsaved fields locally.

The responsive layout puts the form beside the table on desktop and above it on smaller screens. The mobile table presents the description inside the row header while retaining the delete action. Loading and mutation feedback use announcements, and an empty collection has a different message from zero filter matches.

The slice normalizes posts with `createEntityAdapter` and maintains API ordering. `createSelector` derives literal, Unicode case-insensitive substring matches from the Redux snapshot. The mutation thunks upsert or remove the post from the successful response. Rejected mutations preserve entities, including DELETE 404. Known API rejections show a public error. A timeout, transport loss or unexpected response can occur after persistence. An uncertain create locks creation for the rest of the view and preserves the draft. An uncertain delete locks that ID and retains its entity. A persistent alert offers an explicit page reload and explains that unsaved form input will be lost. Thunk conditions also prevent overlapping creates and duplicate deletes of a pending ID.

### View lifecycle

The posts view boundary (`App`) owns a lazily initialized store. The page effect dispatches the list thunk, whose synchronous condition requires idle status. Its pending action claims the attempt before the request settles. Strict Mode replay uses the same committed store and cleanup leaves the in-flight request alone. Both success and failure consume the attempt. A real reload or remount initializes a new store and permits another GET. A response from an old view can only reach its old store.

Mutations require successful initial loading so a late list response cannot overwrite a mutation. Filtering is synchronous and has no transport dependency. After a load error, the view shows an explanation and the user can reload the page to make a new attempt. The persistence source of truth is PostgreSQL and Redux owns the current view snapshot.

Docker Compose provides PostgreSQL locally. The GitHub Actions workflow defines the [quality checks](TESTING.md).

## Delivery topology

The separate `compose.delivery.yml` builds from the root npm lockfile. A
PostgreSQL TCP health check gates a one-shot migration service. The compiled
NestJS runtime starts only after `prisma migrate deploy` completes successfully.
The migration image carries the Prisma CLI, configuration and migrations. The
runtime uses a production dependency install and the compiled Prisma client.
Nginx serves the built frontend and proxies `/api` on the same origin. Its
Docker DNS resolver tracks API container replacement. The database network is
internal, the PostgreSQL volume persists between runs, and only Nginx publishes
a loopback port. The developer Compose file remains independent.
