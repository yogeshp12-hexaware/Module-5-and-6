# Automated Test Cases For The ToDo App

This document describes the automated Mocha test cases created for the React + Node ToDo application in `todo-app`.

## Test Files

- Backend tests: `module-06-test-driven-development/todo-app/backend/test/backend.test.js`
- Frontend tests: `module-06-test-driven-development/todo-app/frontend/test/frontend.test.cjs`

## Backend Unit Tests

### TC-BE-001: Return Empty Task List By Default

- Objective: Confirm the backend returns an empty array when no tasks have been created.
- Test File: `backend/test/backend.test.js`
- Endpoint: `GET /tasks`
- Steps:
  1. Reset the in-memory task list.
  2. Send a request to `GET /tasks`.
- Expected Result:
  - Response status is `200`.
  - Response body is `[]`.

### TC-BE-002: Reject Task Creation Without Title

- Objective: Confirm the backend validation blocks task creation when `title` is missing.
- Test File: `backend/test/backend.test.js`
- Endpoint: `POST /tasks`
- Test Data: `{ notes: "Missing title" }`
- Steps:
  1. Reset the in-memory task list.
  2. Send a request to `POST /tasks` without a `title`.
- Expected Result:
  - Response status is `400`.
  - Response body is `{ "error": "Task title is required." }`.

### TC-BE-003: Create Task And Normalize Input

- Objective: Confirm a valid task is created and text fields are trimmed correctly.
- Test File: `backend/test/backend.test.js`
- Endpoint: `POST /tasks`
- Test Data: `{ title: "  Buy milk  ", due: "2026-04-20", notes: "  2 liters  " }`
- Steps:
  1. Reset the in-memory task list.
  2. Send a valid create request to `POST /tasks`.
- Expected Result:
  - Response status is `201`.
  - `title` is stored as `Buy milk`.
  - `notes` is stored as `2 liters`.
  - `due` is stored as `2026-04-20`.
  - `completed` is `false`.
  - The response includes a generated `id` and valid `createdAt` timestamp.

### TC-BE-004: Toggle Task Completion

- Objective: Confirm a created task can be marked complete.
- Test File: `backend/test/backend.test.js`
- Endpoint: `PATCH /tasks/:id/complete`
- Steps:
  1. Create a task with `POST /tasks`.
  2. Capture the returned task ID.
  3. Send `PATCH /tasks/:id/complete`.
- Expected Result:
  - Response status is `200`.
  - The returned task has `completed: true`.

### TC-BE-005: Return 404 For Unknown Task

- Objective: Confirm the API responds correctly when a task ID does not exist.
- Test File: `backend/test/backend.test.js`
- Endpoint: `PATCH /tasks/:id/complete`
- Test Data: `missing-task`
- Steps:
  1. Reset the task list.
  2. Send `PATCH /tasks/missing-task/complete`.
- Expected Result:
  - Response status is `404`.
  - Response body is `{ "error": "Task not found." }`.

## Frontend Unit Tests

### TC-FE-001: Load And Render Saved Tasks

- Objective: Confirm the React app fetches saved tasks and renders them on load.
- Test File: `frontend/test/frontend.test.cjs`
- Mock Behavior: `fetch` returns one saved task.
- Steps:
  1. Mock the backend response with one existing task.
  2. Render the `App` component.
  3. Wait for the task to appear.
- Expected Result:
  - The task title is shown.
  - The item count shows `1 item(s)`.
  - Task notes are displayed.

### TC-FE-002: Submit New Task And Clear Form

- Objective: Confirm the form submits correctly, shows success feedback, and resets fields.
- Test File: `frontend/test/frontend.test.cjs`
- Mock Behavior:
  - Initial `fetch` returns an empty list.
  - Submit `fetch` returns a created task.
- Steps:
  1. Render the `App` component.
  2. Wait until the initial empty state is shown.
  3. Enter title, due date, and notes.
  4. Submit the form.
- Expected Result:
  - Success message `Task saved to the backend.` is shown.
  - The created task appears in the list.
  - Title, due date, and notes fields are cleared.
  - The frontend sends a `POST` request to `/tasks` with the expected payload.

### TC-FE-003: Show Validation Error From Backend

- Objective: Confirm the UI shows an error when the backend rejects the submitted task.
- Test File: `frontend/test/frontend.test.cjs`
- Mock Behavior:
  - Initial `fetch` returns an empty list.
  - Submit `fetch` returns `400` with `Task title is required.`
- Steps:
  1. Render the `App` component.
  2. Wait until the initial empty state is shown.
  3. Enter an invalid whitespace-only title.
  4. Submit the form.
- Expected Result:
  - The error message `Task title is required.` is displayed in the UI.

### TC-FE-004: Toggle Completion From The UI

- Objective: Confirm clicking the completion button updates the task state in the interface.
- Test File: `frontend/test/frontend.test.cjs`
- Mock Behavior:
  - Initial `fetch` returns one incomplete task.
  - Toggle `fetch` returns the same task with `completed: true`.
- Steps:
  1. Render the `App` component.
  2. Wait for the task to appear.
  3. Click `Mark complete`.
- Expected Result:
  - The task updates in the UI.
  - The button label changes from `Mark complete` to `Mark undone`.

## Execution

Run the automated tests with:

```bash
cd module-06-test-driven-development/todo-app/backend
npm test

cd ../frontend
npm test
```
