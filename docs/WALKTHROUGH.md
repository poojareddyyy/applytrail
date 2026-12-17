# Code walkthrough

A guide for explaining every part of ApplyTrail. Read it once, then open the files while you read.

## 1. One request, end to end

Example: moving a card to "Interview".

1. **Client:** the card's `<select>` calls `onMove` in `BoardPage`, which calls `data.move(id, 'interview')` from `useApplications`.
2. `api/applications.js` sends `PATCH /api/applications/:id/status` through `api/client.js`, which adds the `Authorization: Bearer <token>` header.
3. **Server routes:** `applicationRoutes.js` runs `requireAuth` for all routes, then `router.param('id')` rejects ids that are not 24 hex characters (400), then `validate(statusSchema)` checks that `status` is one of the six allowed values.
4. `requireAuth` verifies the JWT, loads the user, and sets `req.user`.
5. `applicationController.updateStatus` calls `applicationService.update(userId, id, { status })`.
6. The service finds the document with `{ _id, user: userId }` (so other users' documents are never reachable), pushes an entry to `statusHistory`, and saves. Mongoose validators run again at this point.
7. The client calls `refresh()`, which reloads the list and the stats, so the funnel bar and deadline list update.

## 2. Backend

| File | Job | Why it exists |
| --- | --- | --- |
| `config/env.js` | Reads environment variables, fails fast if `JWT_SECRET` is missing | Misconfiguration should stop the server at startup, not cause bugs later |
| `models/User.js`, `models/Application.js` | Mongoose schemas | Data shape, defaults, enums, max lengths, an index on `user` and `status` |
| `validators/schemas.js` | Zod schemas for every input | One place defines what valid input is; unknown fields are stripped, so a client cannot set `user` |
| `middleware/validate.js` | Runs a schema and replaces `req.body` or `req.query` with the cleaned result | Controllers only ever see valid data |
| `middleware/auth.js` | JWT check | Protects routes |
| `middleware/errorHandler.js` | Converts every error to `{ error: { message, details } }` | Consistent responses; 500 details are hidden from clients |
| `services/authService.js` | Hashing with bcrypt, token signing, login | Business logic stays out of controllers |
| `services/applicationService.js` | Queries scoped to the user, search, sorting, status history | Same reason, and easy to test |
| `services/statsService.js` | Pure functions: `computeStats`, `daysUntil` | No database or clock inside, so unit tests are simple and exact |
| `controllers/*` | Read the request, call a service, send the response | Kept thin on purpose |
| `utils/asyncHandler.js` | Passes rejected promises to the error middleware | Avoids try/catch in every controller |

Design decisions worth knowing:

- **Ownership by query:** every service function filters by `user`. An id from another account returns 404, not 403, so the API does not reveal that the record exists.
- **Passwords:** hashed with bcrypt (10 rounds); `passwordHash` is `select: false` and removed in `toJSON`. Login gives the same message for an unknown email and a wrong password.
- **Search:** user text is escaped before it becomes a regular expression, so input such as `(.*` cannot break or slow the query.
- **Dates:** deadlines are stored as UTC midnight. The client sends today's local date with the stats request so "due this week" matches the user's calendar, not the server's.
- **Rate limiting:** auth routes are limited to slow down password guessing.
- **Express 4, CommonJS, Zod 3:** chosen for stability and simplicity.

## 3. Frontend

- `api/client.js`: one `request()` function. It adds the token, parses JSON, and throws `ApiError` (with field `details`) on failure. A 401 triggers logout.
- `context/AuthContext.jsx`: holds the user, restores a saved token on page load (`booting`), and exposes `login`, `register`, `logout`.
- `hooks/useApplications.js`: all data fetching and mutations for the board. It debounces search, ignores out-of-date responses with a request counter, and refreshes list and stats after each change.
- `components/`: small presentational pieces (`FunnelSummary`, `Board`, `ApplicationCard`, `DeadlineList`, `Toolbar`, `ApplicationModal`). The modal validates first on the client, then maps server `details` back onto the fields.
- `pages/`: `AuthPage` (sign in and register share one form) and `BoardPage` (assembles everything).
- `utils/dates.js`: deadline maths and labels, covered by tests.
- Accessibility: labelled inputs, `role="dialog"`, Escape closes the modal, visible focus styles, `aria-label`s on the funnel bar and board columns, reduced-motion support.

## 4. Questions you may be asked

- **Why Zod and not only Mongoose validation?** Zod rejects bad input early with clear field messages and strips unknown fields. Mongoose still enforces the rules as a second layer.
- **How do you stop one user reading another's data?** Every query includes `user: req.user.id`; there is an integration test for it.
- **Why a `services` layer?** Controllers handle HTTP; services hold the rules and database access. That makes the logic testable and reusable.
- **Why is `computeStats` a pure function?** It takes data and "today" as arguments, so tests give exact results without a database or clock.
- **What happens when a token expires?** `jwt.verify` throws, the error handler returns 401, the client's `request()` calls the unauthorized handler, and the user is signed out.
- **What would you improve next?** Drag and drop, httpOnly cookies, pagination, email reminders.
