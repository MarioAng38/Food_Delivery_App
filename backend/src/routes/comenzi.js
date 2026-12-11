import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaComanda } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapComanda(row) {
  return { ...row, delivered: Boolean(row.delivered) };
}

// JOIN cu restaurante, ca răspunsul să conțină și numele restaurantului
async function getComanda(id, userId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.quantity, c.delivered, c.payment_method, c.restaurant_id,
            r.nume AS restaurant, c.created_at
     FROM comenzi c
     LEFT JOIN restaurante r ON r.id = c.restaurant_id
     WHERE c.id = ? AND c.user_id = ?`,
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
  const comanda = await getComanda(id, req.user.id);
  if (!comanda) {
    res.status(404).json({ error: "Comanda nu există" });
    return null;
  }
  return comanda;
}

// GET /comenzi
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.quantity, c.delivered, c.payment_method, c.restaurant_id,
            r.nume AS restaurant, c.created_at
     FROM comenzi c
     LEFT JOIN restaurante r ON r.id = c.restaurant_id
     WHERE c.user_id = ?
     ORDER BY c.delivered ASC, c.created_at DESC, c.id DESC`,
    [req.user.id]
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
    [req.user.id, date.restaurant_id, date.name, date.quantity, date.delivered, date.payment_method]
  );
  res.status(201).json(await getComanda(result.insertId, req.user.id));
});

// PATCH /comenzi/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;

  const { erori, date } = valideazaComanda(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  if (Object.keys(date).length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  // Interogare fixă: valorile netrimise rămân cele existente
  const noua = { ...comanda, ...date };
  await pool.query(
    `UPDATE comenzi
     SET name = ?, quantity = ?, delivered = ?, payment_method = ?, restaurant_id = ?
     WHERE id = ? AND user_id = ?`,
    [noua.name, noua.quantity, noua.delivered, noua.payment_method, noua.restaurant_id, comanda.id, req.user.id]
  );
  res.json(await getComanda(comanda.id, req.user.id));
});

// DELETE /comenzi/:id
router.delete("/:id", async (req, res) => {
  const comanda = await loadComanda(req, res);
  if (!comanda) return;
  await pool.query("DELETE FROM comenzi WHERE id = ? AND user_id = ?", [
    comanda.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
