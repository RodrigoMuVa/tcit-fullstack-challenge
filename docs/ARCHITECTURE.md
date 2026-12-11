# Software Architecture

The backend section describes the implemented API. The frontend section describes the target design. See [development](DEVELOPMENT.md) for the current baseline and [decision records](adr) for trade-offs.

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

Use `apps/frontend/src/features/posts/` for the view, components, posts API client, slice and selectors. Keep store setup and typed hooks in the app layer and use Axios for the three endpoints. Use Material UI for the responsive form, filter, list, confirmation dialog and feedback. Use labeled controls, keyboard navigation, visible focus and accessible status announcements. Distinguish an empty collection from zero filter matches.

Normalize posts with `createEntityAdapter` and keep filter text and form inputs in the view. Use `createSelector` to derive case-insensitive substring matches from the current Redux snapshot. Use `createAsyncThunk` for API operations. Apply the response with an upsert after creation and remove the returned ID after deletion. Rejected mutations preserve entities and display feedback. Disable duplicate submissions and deletion for the same pending row.

### View lifecycle

Create the posts store within a provider mounted at the posts view boundary and retain the committed store for that view's lifetime. Use a lazy initializer and keep construction free of network side effects. Dispatch the list thunk from the view effect and use its synchronous `condition` to allow dispatch only while list status is idle. The pending action claims the attempt before the request settles. Fulfilled and rejected states both prevent another attempt. Effect cleanup does not cancel or reset the attempt. Strict Mode replay retains the committed store, while genuine unmount and re-entry create a fresh store. A response from an old view can only reach its old store.

Keep mutations unavailable until the list has loaded successfully so a late list response cannot overwrite a mutation. Keep filtering synchronous and exclude polling, list retries within the same view, reconnect handlers and automatic refetches. The persistence source of truth is PostgreSQL and Redux owns the current view snapshot.

Docker Compose provides PostgreSQL locally. GitHub Actions will run the planned [quality checks](TESTING.md).
