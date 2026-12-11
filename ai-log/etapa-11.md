# Stage 11: authentication with JWT

## Tool

Claude Code

## Task

Review the Stage 11 changes I had already made locally against the Stage 11
guide (TaskFlow example), complete what was missing for the orders app, and run
the checks from the guide's grading table.

## Result

Already done locally before the review: `bcryptjs` and `jsonwebtoken`
installed, `middleware/auth.js` (`requireAuth`), `routes/auth.js` (register,
login, me), `/auth` and the protected `/comenzi` in `app.js`, `req.user.id`
instead of `DEMO_USER_ID` in all five places of `routes/comenzi.js`, the
`JWT_SECRET` check in `server.js`, and two demo users with a bcrypt hash in
`schema.sql`.

Added or fixed in the review:

- `backend/.env.example` had no `JWT_SECRET` / `JWT_EXPIRES_IN`, so a clean
  clone (which copies `.env.example`) would not start. Added both.
- Removed the unused native `bcrypt` package (only `bcryptjs` is used).
- Demo users renamed from `@taskflow.local` to `@fooddelivery.local`, with
  their orders split 3 + 3 between them; the seed comments were updated.
- The ownership-rule comment added to `routes/comenzi.js`; the password
  length message in `routes/auth.js` written without a template literal, so
  the backend still has no `${` near SQL.
- The whole frontend part: token and auth functions in `api.js`,
  `auth/AuthContext.jsx`, `auth/ProtectedRoute.jsx`, `LoginPage.jsx`,
  `RegisterPage.jsx`, `AuthForm.module.css`, `AuthProvider` in `main.jsx`,
  public and private routes in `App.jsx`, user name and Ieșire button in
  `Layout.jsx` (the theme toggle stays).
- README Stage 11 section with the checklist, and this log.

## Tests

- `node --check` on every backend file; `npm run lint` and `npm run build`
  in `frontend/` pass. No `DEMO_USER_ID`, `req.body.user_id` or `req.query`
  in `backend/src`.
- The server stops with "JWT_SECRET lipsește sau e prea scurt" when the
  secret is empty or short.
- API, with two new users registered like the grader does: register 201
  (no hash in the answer), same email again 409, short password 400; all
  hashes in `users` start with `$2b$10$`. Wrong password and unknown email:
  both 401 "Email sau parolă greșită"; demo login 200. `/comenzi` without a
  token or with a fake one: 401; `/auth/me` 200. An order created by the first
  user (with `user_id: 2` in the body) is only in the first user's list; the
  second user gets 404 on GET, PATCH and DELETE, and the order stays
  unchanged; the owner's PATCH 200 and DELETE 204. Ana's and Bogdan's lists
  have no order in common.
- Browser: `/comenzi/1` without login goes to `/login`; a wrong password shows
  the server message; Ana's login opens `/comenzi/1`; a reload keeps the
  session; Ieșire goes back to `/login` and clears the token; Bogdan sees
  only his three orders and gets "Comanda nu există" on `/comenzi/1`; a fake
  token in `localStorage` logs the user out to `/login`.
- These tests ran on a database seeded with the earlier `@taskflow.local`
  emails; `docker compose down -v` is needed once to load the new seed.
