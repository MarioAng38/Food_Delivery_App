import { Router } from "express";
import { parseId, valideazaComanda } from "../validation.js";

const router = Router();

// Etapa 9: datele stau în memorie și se pierd la repornire (Etapa 10 le mută în MariaDB)
let comenzi = [
  { id: 1, name: "Pizza Margherita", quantity: 2, delivered: false, payment_method: "CARD_ONLINE", restaurant: "Pizza Napoli" },
  { id: 2, name: "Sushi Platter (24 pcs)", quantity: 1, delivered: true, payment_method: "CASH_ON_DELIVERY", restaurant: "Sushi Zen" },
  { id: 3, name: "Double Cheeseburger + Fries", quantity: 1, delivered: false, payment_method: "APPLE_PAY", restaurant: "Burger House" },
  { id: 4, name: "Chicken Wrap Combo", quantity: 3, delivered: false, payment_method: "CASH_ON_DELIVERY", restaurant: "Burger House" },
  { id: 5, name: "Vegetarian Ramen", quantity: 1, delivered: true, payment_method: "CARD_ONLINE", restaurant: "Sushi Zen" },
];
let nextId = 6;

// Validează :id și găsește comanda, sau răspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = comenzi.findIndex((c) => c.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Comanda nu există" });
  }
  return index;
}

// GET /comenzi
router.get("/", (req, res) => {
  res.json(comenzi);
});

// GET /comenzi/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(comenzi[index]);
});

// POST /comenzi
router.post("/", (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const comanda = { id: nextId++, ...date };
  comenzi.push(comanda);
  res.status(201).json(comanda);
});

// PATCH /comenzi/:id (modificare parțială)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  const { erori, date } = valideazaComanda(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  comenzi[index] = { ...comenzi[index], ...date };
  res.json(comenzi[index]);
});

// DELETE /comenzi/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  comenzi.splice(index, 1);
  res.status(204).end();
});

export default router;
