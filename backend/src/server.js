import "dotenv/config";
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;
const INCERCARI = 10;
const PAUZA_MS = 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  process.exit(1);
}

// MariaDB poate avea nevoie de câteva secunde după docker compose up,
// așa că verificarea se reîncearcă în loc să oprească serverul
async function verificaBaza() {
  for (let i = 1; i <= INCERCARI; i++) {
    try {
      await pool.query("SELECT 1");
      console.log("Conectat la MariaDB");
      return;
    } catch (err) {
      console.error(`Nu mă pot conecta la baza de date (încercarea ${i}/${INCERCARI}):`, err.message);
      if (i < INCERCARI) {
        await new Promise((resolve) => setTimeout(resolve, PAUZA_MS));
      }
    }
  }
  console.error("Baza de date nu răspunde. Serverul rămâne pornit, dar rutele cu date întorc 500.");
}

// Serverul ascultă imediat pe 3001; /health răspunde chiar dacă baza încă pornește
app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
  verificaBaza();
});
