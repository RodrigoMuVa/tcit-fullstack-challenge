# Posts API Contract

The backend implements this contract. Requests and responses use camelCase JSON.

| Method and path         | Success | Body                                          |
| ----------------------- | ------- | --------------------------------------------- |
| `GET /api/posts`        | 200     | Array of all posts, including `[]` when empty |
| `POST /api/posts`       | 201     | Created post                                  |
| `DELETE /api/posts/:id` | 200     | Deleted post                                  |

Each post is a flat JSON object with the following fields.

| Field         | Type   | Format                         |
| ------------- | ------ | ------------------------------ |
| `id`          | string | UUID                           |
| `name`        | string | Nonblank, up to 150 characters |
| `description` | string | Nonblank                       |
| `createdAt`   | string | ISO 8601 UTC timestamp         |

POST accepts a JSON object containing exactly `name` and `description`. Both
must be strings and are trimmed before validation and storage. Unknown fields,
missing values, non-string values, blank values, and names over the schema
limit return 400. The 150-character rule counts Unicode code points after
trimming. NUL characters and unpaired UTF-16 surrogates return 400 because
they cannot be stored as PostgreSQL UTF-8 text. The Express JSON parser
returns 400 for malformed JSON, 415 for an unsupported charset or content
encoding, and 413 above its default 100 KiB body limit.

DELETE validates the UUID path parameter and returns 400 for malformed IDs and
404 for valid IDs with no matching row. Use the common error envelope
`{ "statusCode": 400, "message": "Invalid request" }` with a public message
for the status. Unexpected errors use 500 and a generic public message.
Keep stack traces, database errors and secrets out of responses.

GET lists newest posts first, breaking timestamp ties by ascending ID. With `NODE_ENV=development`, Swagger UI is available at
`/api/docs` and the OpenAPI JSON document at `/api/docs/openapi.json`. See the [acceptance criteria](../specs/001-post-management/acceptance-criteria.md).
