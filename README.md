# User management

A small web app to list, view, create, edit and delete users.

- **Database:** PostgreSQL
- **Backend:** Node.js and Express (REST API)
- **Frontend:** React (Vite is used only to run and build it)

There is no login yet, so run it only on your own computer.

## How it behaves

- A user has a first name, last name, unique email, role (`admin`, `viewer` or `graduate`), status (`active`, `pending` or `inactive`) and created date.
- Every new user starts as `pending`.
- Deleting a user sets the status to `inactive`. The user stays in the database, keeps the email, and can be activated again.
- The list hides inactive users unless you tick **Show inactive**.

## Set up (once)

You need Node.js 22 and PostgreSQL. These steps were written for Ubuntu and PostgreSQL 18.

1. Create the database user and the database. Choose a password when asked.

   ```
   sudo -u postgres createuser --pwprompt app_user
   sudo -u postgres createdb --owner=app_user user_management
   ```

2. Install the backend and create your settings file:

   ```
   cd backend
   npm install
   cp .env.example .env
   ```

   Open `backend/.env` and type the password after `PGPASSWORD=`. Git ignores this file.

3. Create the `users` table, still in the `backend` folder:

   ```
   psql -h localhost -U app_user -d user_management -f schema.sql
   ```

4. Install the frontend:

   ```
   cd ../frontend
   npm install
   ```

## Run

Use two terminals, both starting in the project folder.

| Terminal | Commands | Address |
|---|---|---|
| 1: backend | `cd backend`, then `npm run dev` | http://localhost:3000 |
| 2: frontend | `cd frontend`, then `npm run dev` | http://localhost:5173 |

Open http://localhost:5173 in your browser.

Keep these ports. The frontend calls the API on port 3000, and the API allows only the page on port 5173 (cors).

## API

| Action | Request |
|---|---|
| Check the server and database | `GET /api/health` |
| List active and pending users | `GET /api/users` |
| List all users | `GET /api/users?includeInactive=true` |
| View one user | `GET /api/users/:id` |
| Create a user | `POST /api/users` |
| Edit or activate a user (send all fields) | `PUT /api/users/:id` |
| Delete a user (soft delete) | `DELETE /api/users/:id` |

Example body for `PUT`. For `POST`, leave out `status`:

```json
{
  "firstName": "Ann",
  "lastName": "Lee",
  "email": "ann@example.com",
  "role": "viewer",
  "status": "active"
}
```

Error codes: `400` wrong input, `404` user not found, `409` email already used.
