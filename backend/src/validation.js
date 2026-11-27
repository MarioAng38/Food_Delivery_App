// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile fixe trebuie să fie identice cu cele din frontend/src/constants.js.
export const PAYMENT_METHODS = ["CARD_ONLINE", "CASH_ON_DELIVERY", "APPLE_PAY"];
export const QUANTITY_MIN = 1;
const NAME_MAX = 100;
const RESTAURANT_MAX = 100;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaComanda(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      erori.push("name este obligatoriu");
    } else if (body.name.trim().length > NAME_MAX) {
      erori.push(`name are maximum ${NAME_MAX} de caractere`);
    } else {
      date.name = body.name.trim();
    }
  }

  if (!partial || body.quantity !== undefined) {
    const q = body.quantity ?? QUANTITY_MIN;
    if (!Number.isInteger(q) || q < QUANTITY_MIN) {
      erori.push(`quantity trebuie să fie un număr întreg de cel puțin ${QUANTITY_MIN}`);
    } else {
      date.quantity = q;
    }
  }

  if (body.delivered !== undefined) {
    if (typeof body.delivered !== "boolean") {
      erori.push("delivered trebuie să fie true sau false");
    } else {
      date.delivered = body.delivered;
    }
  } else if (!partial) {
    date.delivered = false;
  }

  if (!partial || body.payment_method !== undefined) {
    const p = body.payment_method ?? PAYMENT_METHODS[0];
    if (!PAYMENT_METHODS.includes(p)) {
      erori.push(`payment_method trebuie să fie una din: ${PAYMENT_METHODS.join(", ")}`);
    } else {
      date.payment_method = p;
    }
  }

  if (!partial || body.restaurant !== undefined) {
    if (typeof body.restaurant !== "string" || body.restaurant.trim() === "") {
      erori.push("restaurant este obligatoriu");
    } else if (body.restaurant.trim().length > RESTAURANT_MAX) {
      erori.push(`restaurant are maximum ${RESTAURANT_MAX} de caractere`);
    } else {
      date.restaurant = body.restaurant.trim();
    }
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
