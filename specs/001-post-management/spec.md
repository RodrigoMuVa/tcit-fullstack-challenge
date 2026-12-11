# Feature 001: Post Management

## User Story 1: List Posts

As a user, I want to view all existing posts.

### Acceptance Criteria

- Fetch all posts once when the view loads.
- Store the response in Redux.
- Display name and description.
- Display an empty state when no posts exist.
- Display an error state when loading fails.

## User Story 2: Create Post

As a user, I want to create a post.

### Acceptance Criteria

- Name and description are required.
- Reject whitespace-only input.
- Persist the post in PostgreSQL.
- Return the created post from the API.
- Add the returned post to Redux.
- Do not refetch the complete list.

## User Story 3: Delete Post

As a user, I want to delete an existing post.

### Acceptance Criteria

- Allow deletion of an existing post.
- Remove the post from PostgreSQL.
- Return the deleted post from the API.
- Remove the returned post from Redux.
- Do not refetch the complete list.
- Handle nonexistent posts with HTTP 404.

## User Story 4: Filter Posts

As a user, I want to filter posts by name.

### Acceptance Criteria

- Filtering is case-insensitive.
- Filtering supports partial name matching.
- Filtering operates exclusively on Redux state.
- Clearing the filter restores all posts.
- Filtering never triggers an HTTP request.

## Critical Integration Scenario

Given the application has successfully loaded:

1. Create a post.
2. Filter by its name.
3. Clear the filter.
4. Delete the post.

Expected network requests:

- GET /api/posts: 1
- POST /api/posts: 1
- DELETE /api/posts/:id: 1

No additional GET requests are allowed.
