# Challenge Requirements

## Mandatory Challenge Requirements

### Functional Requirements

| ID     | Requirement                                         |
| ------ | --------------------------------------------------- |
| FR-001 | List all posts                                      |
| FR-002 | Create a post with name and description             |
| FR-003 | Delete an existing post                             |
| FR-004 | Filter posts locally by name                        |
| FR-005 | Return the created post after creation              |
| FR-006 | Return the deleted post after deletion              |
| FR-007 | Provide a creation form, name filter and posts list |

### Technical Requirements

| ID     | Requirement                                |
| ------ | ------------------------------------------ |
| TR-001 | React frontend                             |
| TR-002 | Redux state management                     |
| TR-003 | Node.js backend                            |
| TR-004 | PostgreSQL database                        |
| TR-005 | REST API using JSON                        |
| TR-006 | camelCase naming conventions               |
| TR-007 | Fetch the complete list once per view load |

TR-007 applies from view entry through exit, including failed requests. React
Strict Mode effect replay must share the same attempt. Each genuine re-entry or
reload starts one new attempt. Create and delete update Redux from successful API
responses. Filtering, mutations and background activity make zero list requests.

## Additional Quality Requirements

The project adopts the following implementation and quality decisions. They are
tracked separately from the original challenge requirements.

- Responsive design.
- Accessible form controls.
- Input validation.
- Loading and empty states.
- Error handling and mutation notifications.
- Case-insensitive substring matching for the name filter.
- Confirmation before deletion.
- Automated tests.
- Docker-based local environment.
- API documentation.
- Continuous integration.

See the [API contract](API.md) for HTTP conventions and the
[acceptance matrix](../specs/001-post-management/acceptance-criteria.md) for traceability.

## Out of Scope

- Authentication and authorization.
- Editing posts.
- Server-side filtering.
- Pagination.
- File attachments.
- Real-time synchronization.
