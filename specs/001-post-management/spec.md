# Feature 001 — Post Management

Status: posts API implemented. The posts view is pending implementation.

| Story         | User outcome                                                                                     | Requirements                           |
| ------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------- |
| List posts    | As a user, I can see the name and description of every saved post when I open the view.          | FR-001, FR-007, TR-007                 |
| Create a post | As a user, I can submit a name and description and see the stored post appear.                   | FR-002, FR-005, FR-007, TR-004, TR-007 |
| Delete a post | As a user, I can confirm deletion and see the deleted post disappear.                            | FR-003, FR-006, TR-004, TR-007         |
| Filter posts  | As a user, I can find posts by part of their name and clear the filter to see the complete list. | FR-004, FR-007, TR-007                 |

The form rejects blank values, including whitespace-only input. The filter
matches partial names without case sensitivity. The view provides loading,
error, empty collection and no-match states. Mutations produce feedback and
leave the list unchanged on failure.

For a successful view visit, initial load, create, filter, clear and delete
produce one list GET, one POST and one DELETE. Strict Mode effect replay
shares the same list attempt. A genuine re-entry starts a new attempt.

See [requirements](../../docs/REQUIREMENTS.md) for scope,
[API contract](../../docs/API.md) for payloads,
[acceptance criteria](acceptance-criteria.md) for observable outcomes and
[plan](plan.md) for the implementation sequence.
