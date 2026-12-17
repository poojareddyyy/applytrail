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
git clone <this-repo-url>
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

Add screenshots to `docs/screenshots/` and link them here:

- [ ] Sign-in page
- [ ] Pipeline board with funnel bar
- [ ] Add / edit application form
- [ ] Deadlines list and search/filter

(Optional: link a short demo video here.)

## AI development experience (Code0)

> **Fill this section in honestly from your own Code0 sessions.** Describe how you used the Code0 VS Code extension across the project, and what you checked yourself.

I used the Code0 VS Code extension for: _[summary]_.

### 3 to 5 specific tasks where I used Code0

| # | Task | How Code0 helped | What I independently verified | Outcome |
| --- | --- | --- | --- | --- |
| 1 | _e.g. Understanding the codebase_ | | | |
| 2 | _e.g. Writing the application API and database integration_ | | | |
| 3 | _e.g. Debugging a failing request or test_ | | | |
| 4 | _e.g. Refactoring or adding tests_ | | | |

## Known limitations

- Moving an application between stages uses a dropdown on the card; there is no drag and drop yet.
- Authentication tokens are stored in `localStorage`; a production deployment should consider httpOnly cookies.
- No password reset or email verification.
- Deadlines are whole dates without a time or timezone.
- Pagination is not implemented; the board loads all of a user's applications (fine for personal use).
- The in-memory MongoDB used by integration tests needs an internet connection on its first run.

## Possible next steps

Drag and drop between columns, reminders by email, an interview log per application, and CSV export.
