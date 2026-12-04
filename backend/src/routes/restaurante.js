import { Router } from "express";
import { pool } from "../db.js";
const router = Router();
// GET /restaurante (lista folosită de selectorul din formular)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume FROM restaurante ORDER BY nume");
  res.json(rows);
});
export default router;