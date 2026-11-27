# Stage 9: own backend with Node.js and Express

## Tool

Claude Code

## Task

Validate the replacement of json-server with an Express API in `backend/`, following the Stage 9
guide: five REST routes for `/comenzi`, server side validation, correct HTTP
codes, CORS, and error handling; then remove json-server from `frontend/`.

## Result

- Validated new `backend/` project (Express 5, `"type": "module"`, `start` and `dev`
  scripts), with `.env.example` (`PORT`, `CORS_ORIGIN`) and `.gitignore`.
- `src/app.js` sets up `cors()`, `express.json()`, `/health`, the `/comenzi`
  router, a JSON 404 for unknown routes and a central error handler;
  `src/server.js` only calls `listen`.
- `src/routes/comenzi.js` keeps the five sample orders in memory and
  implements GET list, GET by id, POST, PATCH and DELETE. A helper,
  `gasesteIndex`, answers 400 for an invalid id and 404 for a missing order.
- `src/validation.js` checks every field, fills defaults (`quantity` 1,
  `delivered` false, `payment_method` CARD_ONLINE) and keeps only known fields.
  The payment methods match `frontend/src/constants.js`.
- `frontend/src/api.js` now shows the server's `error` message. `db.json`, the
  `api` script and the `json-server` package were removed, and
  `package-lock.json` was refreshed with `npm install`.

## Tests

- `npm ci` and `npm start` in `backend/` on a clean copy: the API starts on
  port 3001 and `/health` returns `{ "status": "ok" }`.
- curl: list 200; POST with the `tw.json` sample 201 (extra `id` ignored); GET
  200; PATCH 200; DELETE 204; GET on the deleted id 404. POST `{}` and POST
  with an empty name 400 with `{ "error": "..." }`; malformed JSON 400;
  `/comenzi/abc` 400; unknown route 404.
- Frontend built with `VITE_API_URL=http://localhost:3001` and served on port
  5173, checked in a headless browser: add, toggle and delete persist after a
  reload; `/comenzi/999` shows "Comanda nu există"; the response carries
  `Access-Control-Allow-Origin: http://localhost:5173` and the console has no
  CORS errors.
- `npm run build` and `npm run lint` in `frontend/`: passed.
- No Git commands, commit, or push were performed.
