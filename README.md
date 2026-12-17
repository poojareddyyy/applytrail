# ApplyTrail

A MERN app for tracking internship and job applications from wishlist to offer.

Campus drives and online assessments pile up fast, each with its own deadline and stage. ApplyTrail keeps every application in one pipeline, shows where you stand in a single funnel bar, and lists what is due this week.

## Features

- **Accounts:** register and sign in with JWT authentication; every user sees only their own data.
- **Pipeline board:** six stages (Wishlist, Applied, Assessment, Interview, Offer, Rejected). Move an application between stages from its card.
- **Funnel summary:** one proportional bar plus counts per stage, and the share of sent applications that reached an assessment or later.
- **Deadlines:** a "Due this week" list with overdue warnings, and colour-coded deadline labels on cards.
- **Search, filter, sort:** by company, role or location; by job type; by newest, oldest, soonest deadline or company name.
- **Add, edit and delete** applications with company, role, stage, job type, location, stipend, deadline, applied date, source, posting link and notes.
- **Validation and clear errors** on both client and server, with field-level messages.

## Technologies used

| Layer | Tools |
| --- | --- |
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 4, Zod (validation), JWT, bcryptjs, Helmet, CORS, express-rate-limit, Morgan |
| Frontend | React 18, React Router, Vite, plain CSS |
| Testing | Jest and Supertest (API), mongodb-memory-server, Vitest (client utilities) |

## Application architecture

```
React client (Vite)                Express API                          MongoDB
-------------------                -----------                          -------
pages/ components/                 routes/        URL -> controller
hooks/useApplications   --JSON-->  middleware/    auth, validate, errors
api/ (fetch wrapper)    <--JSON--  controllers/   thin: HTTP in, HTTP out   --Mongoose-->  users
context/AuthContext                services/      business rules, queries                  applications
                                   models/        schemas
                                   validators/    Zod schemas
```

Request flow: `route -> requireAuth -> validate(schema) -> controller -> service -> model`. Errors from any layer reach one central `errorHandler`, which returns `{ "error": { "message", "details" } }`.

Project layout:

```
server/src/   config/ models/ validators/ middleware/ services/ controllers/ routes/ utils/ app.js server.js
server/tests/ unit/ (no database needed)   integration/ (real MongoDB)
client/src/   api/ context/ hooks/ components/ pages/ utils/ styles/
docs/         WALKTHROUGH.md  (how every part works)
```

### API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account, returns user and token |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | List (`status`, `jobType`, `q`, `sort`) |
| POST | `/api/applications` | Create |
| GET | `/api/applications/stats` | Counts per stage, rates, deadlines this week |
| GET / PUT / DELETE | `/api/applications/:id` | Read, update, delete one |
| PATCH | `/api/applications/:id/status` | Move to another stage |
| GET | `/api/health` | Health check |

## Setup and installation

Requirements: Node.js 18 or newer, and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/poojareddyyy/applytrail.git
cd applytrail
npm install                        # root tooling (runs both apps together)
npm run setup                      # installs server and client dependencies
cp server/.env.example server/.env # then edit server/.env
```

Set these values in `server/.env`:

| Variable | Meaning |
| --- | --- |
| `MONGO_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/applytrail` |
| `JWT_SECRET` | A long random string used to sign tokens |
| `PORT`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN` | Optional (defaults are in `.env.example`) |

## Running the application

```bash
npm run dev    # API on http://localhost:5000 and web app on http://localhost:5173
```

Or in two terminals: `npm run dev --prefix server` and `npm run dev --prefix client`. Open http://localhost:5173, create an account and add your first application.

Production build of the client: `npm run build --prefix client`.

## Testing

```bash
npm test                       # server (unit + integration) and client tests
npm run test:unit --prefix server   # server unit tests only, no database needed
```

- **Unit tests:** stats calculation, validation schemas, and app-level behaviour (health check, 401s, validation errors, malformed JSON, unknown routes).
- **Integration tests:** register/login, CRUD, search and filters, status history, ownership isolation between users, invalid ids, and stats, against a real MongoDB. By default an in-memory MongoDB is downloaded on first run; to use your own, set `TEST_MONGO_URI=mongodb://127.0.0.1:27017/applytrail_test`.
- **Client tests:** date and deadline helpers (Vitest).

## Screenshots

### Pipeline board and funnel summary
![Pipeline board](docs/screenshots/board.png)

### Add / edit application
![Add application form](docs/screenshots/add-form.png)

### Search and filters
![Search and filters](docs/screenshots/search.png)

### Sign in
![Sign in page](docs/screenshots/login.png)

## AI development experience (Code0)

## AI development experience (Code0)

I used the Code0 VS Code extension as my AI development tool. Code0 runs on top of GitHub Copilot CLI, so I first had to install and sign in to Copilot CLI before it would work. I used Code0 for understanding the codebase, planning a change before writing it, and adding tests. I treated its output as a starting point: I read the code it produced, ran the app and the test suite, and kept or changed things based on what I verified.

### Tasks where I used Code0

| # | Task | How Code0 helped | What I independently verified | Outcome |
| --- | --- | --- | --- | --- |
| 1 | Understanding the codebase | Asked Code0 "tell me about this repo". It summarised the app's purpose, MERN stack, features, folder structure and documented limitations. | Compared its summary with the code: confirmed the features, stack, folders and tests, and found it missed the Assessment stage (there are six stages) and listed email reminders as a limitation although the README only lists it as a future step. Confirmed the React version in `client/package.json`. | Got a quick overview and corrected two inaccuracies, which showed me why I check AI output against the source. |
| 2 | Adding a unit test for `computeStats` | Asked Code0 to write a test for a deadline due exactly today. It read the service and the existing tests, found there was no `computeStats` case for the boundary, and added one. | Read the diff, ran the unit tests (5 passing), then temporarily changed `>= 0` to `> 0` in the service and confirmed the new test failed before restoring it. | Test added and committed, covering the "due today" boundary. |
| 3 | Tracing a request through the stack | Asked Code0 to explain how moving an application to Interview flows from the React card through the API to MongoDB. It walked through the card handler, the `useApplications` hook, the API client, the route middleware (auth, id check, Zod validation), the controller, the service's ownership query, and the save. | Opened each file it named and followed the same path in the code. Confirmed the middleware order, the `{ _id, user }` ownership check, and the status history update. Noted that it left out the "only add history if the status changed" condition and the 401-triggers-sign-out behaviour. | I can now explain the whole request flow, including why queries are scoped by user. |

### What I learned about using AI tools
- Asking for a plan and the affected files before generating code made changes smaller and easier to review.
- Generated code still needs checking: I verified behaviour by running the app and the tests, not only by reading the output.

## Known limitations

- Moving an application between stages uses a dropdown on the card; there is no drag and drop yet.
- Authentication tokens are stored in `localStorage`; a production deployment should consider httpOnly cookies.
- No password reset or email verification.
- Deadlines are whole dates without a time or timezone.
- Pagination is not implemented; the board loads all of a user's applications (fine for personal use).
- The in-memory MongoDB used by integration tests needs an internet connection on its first run.

## Possible next steps

Drag and drop between columns, reminders by email, an interview log per application, and CSV export.
