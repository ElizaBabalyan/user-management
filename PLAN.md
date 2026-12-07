# Plan: User management

## Context
You want to list, view, create, edit and delete users. Today the database exists but is empty, and there is no code.

The app has three parts:

```
React (what you see)  →  Express API (checks the rules)  →  PostgreSQL (stores users)
```

## Why this order?
We build from right to left. The page needs the API, and the API needs the database. We test each part before building on it, so if something breaks, we know it is in the newest step.

## Steps
One at a time. After each step I explain it, you test it, and I wait for "next".

### Part 1: Backend
| # | What we do | Files | Why now | How you test it |
|---|---|---|---|---|
| 1 | Start Git and prepare the password file | `.gitignore`, `backend/.env.example`, `backend/.env` (you type the password) | Git must ignore the password before we save anything | `git status` does not show `.env` |
| 2 | Create the `users` table | `backend/schema.sql` | The API needs a place to store users | `psql` shows the empty table |
| 3 | Start a small Express server | `backend/index.js`, `backend/package.json` | Check the server alone first | Open `http://localhost:3000/api/health` |
| 4 | Connect the server to the database | `backend/db.js`, `backend/index.js` | All later steps need this | The health page says the database is OK |
| 5 | **Create** a user, with input checks | `backend/routes/users.js`, `backend/validateUser.js`, `backend/index.js` | We need users before we can list them | Send good and bad data with `curl` |
| 6 | **List** users and **view** one | `backend/routes/users.js` | Now there is something to show | Open `/api/users` in the browser |
| 7 | **Edit** a user (also makes one active again) | `backend/routes/users.js` | Reuses the checks from step 5 | Change a user, then view it |
| 8 | **Delete** a user (soft) | `backend/routes/users.js` | Last, because it needs the list and edit to test it fully | Delete, see it hidden, make it active again |

### Part 2: Frontend
| # | What we do | Files | Why now | How you test it |
|---|---|---|---|---|
| 9 | Create the React app. Vite always uses port 5173 (`strictPort`), with no proxy | `frontend/` (made by Vite), `frontend/vite.config.js` | The API is ready to use | The start page opens |
| 10 | User list with a "Show inactive" checkbox. React calls `http://localhost:3000/api` directly | `frontend/src/api.js`, `App.jsx`, `UserList.jsx` | Reading is the easiest start | See your users; tick the box |
| 11 | View one user | `UserDetails.jsx`, `App.jsx` | Opens from the list | Click a user |
| 12 | Create form | `UserForm.jsx`, `App.jsx` | First time the page sends data | Add a user; try a used email |
| 13 | Edit form, with a Status field (the create form has none) | `UserForm.jsx`, `App.jsx` | Reuses the create form | Change a name |
| 14 | Delete (asks "Are you sure?") and Activate buttons | `UserList.jsx`, `App.jsx` | Needs the list | Delete, then activate |
| 15 | Simple styling and a full test | `frontend/src/App.css`, `README.md` | Make it work first, then make it nice | The final test below |

### Part 3: Automated tests
| # | What we do | Files | Why now | How you test it |
|---|---|---|---|---|
| 16 | **Skipped, because this is a learning project.** Automated tests for the API, using Node's built-in test tool and a separate test database, so your real users are safe | `backend/tests/users.test.js`, `backend/package.json` (and a small split of `backend/index.js` so tests can start the API) | The API is finished, so the tests can check all of it | Run `npm test` in `backend`; all tests pass |

## The API
| Action | Request |
|---|---|
| List active and pending users | `GET /api/users` |
| List everyone | `GET /api/users?includeInactive=true` |
| View one | `GET /api/users/:id` |
| Create | `POST /api/users` |
| Edit, or make active again | `PUT /api/users/:id` |
| Soft delete | `DELETE /api/users/:id` |

Error answers: `400` = bad input, `404` = user not found, `409` = email already used.

## Small choices I made (tell me if you disagree)
- A new user always starts as **pending**. The API enforces this. You can change the status later, in the edit form.
- Emails are saved in small letters, so `Ann@x.com` and `ann@x.com` count as the same.
- An inactive user **keeps their email**. To reuse it, make that user active again.
- The database sets the created date, and nobody can edit it.
- The API checks input, and the database also enforces role, status and unique email.
- With no login, the server accepts connections **only from your computer**.

## Libraries (I will ask again before installing)
- `express`: runs the API (step 3)
- `pg`: talks to PostgreSQL (step 4)
- `cors`: lets only the page at `http://localhost:5173` read the API's answers in a browser (before step 9)
- `react`, `react-dom` and `vite` with its React plugin: the page (step 9)

## Final test
Create a user → see it in the list → view it → edit it → delete it → check it is hidden → tick "Show inactive" → activate it → refresh the page and check it is still there. Also try an empty name, a bad email and an email that is already used: each must show a clear error.
