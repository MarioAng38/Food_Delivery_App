# Stage 10: persistence and full CRUD with MariaDB

## Tool

Claude Code

## Task

Validate the adaptating process of the Stage 10 guide (TaskFlow example) to the orders app: write
`database/schema.sql`, start MariaDB with Docker Compose, move the `/comenzi`
routes from memory to the database, then review all the code against the
Stage 10 requirements and fix what was missing.

## Result

- `database/schema.sql`: `users`, `restaurante` (the guide's `categorii`) and
  `comenzi`, with `restaurant_id` (FK, `ON DELETE SET NULL`), `user_id` (FK,
  `ON DELETE CASCADE`), `delivered BOOLEAN` and `payment_method` as an ENUM with
  the same values as `validation.js` and `constants.js`. Seed data: the five
  Stage 9 orders plus one order without a restaurant.
- `backend/src/routes/comenzi.js` rewritten after the guide: a shared
  `SELECT_COMANDA` with a LEFT JOIN, `mapComanda` for the boolean, only `?`
  parameters, `AND user_id = ?` on every query, column names for PATCH taken
  from the validated keys.
- `validation.js`: free-text `restaurant` replaced by `restaurant_id`
  (positive integer or `null`). `app.js` turns `ER_NO_REFERENCED_ROW_2` into 400.
- Review fixes: the select's test id is `form-restaurant_id`; the
  list card shows "Fără restaurant" when there is none; README updated.

## Tests

- `docker compose up -d`: container healthy; `SHOW TABLES` lists the three
  tables, `information_schema` shows both foreign keys; an unknown payment
  method is refused by the database; diacritics are stored correctly.
- curl: list 200, ordered by `delivered` then newest; POST with
  `restaurant_id` 99 gives 400 "Restaurantul nu există"; a name containing
  `'); DROP TABLE comenzi; --` is saved as text (201); PATCH 200 with the new
  restaurant name; `/comenzi/1 OR 1=1` 400; missing id 404; `/restaurante`
  returns the three restaurants.
- Data still there after restarting the Node server.
- Frontend: `npm run lint` and `npm run build` pass.
