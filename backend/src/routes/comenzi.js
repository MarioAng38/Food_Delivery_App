import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaComanda } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu restaurante, ca răspunsul să conțină și numele restaurantului
const SELECT_COMANDA = `
  SELECT c.id, c.name, c.quantity, c.delivered, c.payment_method, c.restaurant_id,
         r.nume AS restaurant, c.created_at
  FROM comenzi c
  LEFT JOIN restaurante r ON r.id = c.restaurant_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapComanda(row) {
  return { ...row, delivered: Boolean(row.delivered) };
}

async function getComanda(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_COMANDA} WHERE c.id = ? AND c.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapComanda(rows[0]) : null;
}

// Validează :id și încarcă comanda, sau răspunde cu 400 / 404
async function loadComanda(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const comanda = await getComanda(id, DEMO_USER_ID);
  if (!comanda) {
    res.status(404).json({ error: "Comanda nu există" });
    return null;
  }
  return comanda;
}

// GET /comenzi
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_COMANDA} WHERE c.user_id = ? ORDER BY c.delivered ASC, c.created_at DESC, c.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapComanda));
});

// GET /comenzi/:id
router.get("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (comanda) res.json(comanda);
});

// POST /comenzi
router.post("/", async (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO comenzi (user_id, restaurant_id, name, quantity, delivered, payment_method)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [DEMO_USER_ID, date.restaurant_id, date.name, date.quantity, date.delivered, date.payment_method]
  );
  res.status(201).json(await getComanda(result.insertId, DEMO_USER_ID));
});

// PATCH /comenzi/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;

  const { erori, date } = valideazaComanda(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaComanda
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE comenzi SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), comanda.id, DEMO_USER_ID]
  );
  res.json(await getComanda(comanda.id, DEMO_USER_ID));
});

// DELETE /comenzi/:id
router.delete("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;
  await pool.query("DELETE FROM comenzi WHERE id = ? AND user_id = ?", [
    comanda.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;
