import { useState, type FormEvent } from "react";
import { PAYMENT_METHODS, QUANTITY_MIN } from "../constants.js";
import styles from "./OrderForm.module.css";

type Restaurant = {
  id: number;
  nume: string;
};

type OrderFormData = {
  name: string;
  quantity: number;
  delivered: boolean;
  payment_method: string;
  restaurant_id: number | null;
};

const GOL: OrderFormData = {
  name: "",
  quantity: QUANTITY_MIN,
  delivered: false,
  payment_method: PAYMENT_METHODS[0].value,
  restaurant_id: null,
};

type OrderFormProps = {
  restaurante?: Restaurant[];
  initial?: OrderFormData;
  onSubmit: (comanda: OrderFormData) => Promise<void>;
  submitLabel?: string;
  resetDupaSalvare?: boolean;
  arataStatus?: boolean;
};

export default function OrderForm({
  restaurante = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă Comandă",
  resetDupaSalvare = true,
  arataStatus = false,
}: OrderFormProps) {
  const [name, setName] = useState(initial.name);
  const [quantity, setQuantity] = useState(initial.quantity);
  const [delivered, setDelivered] = useState(initial.delivered);
  const [paymentMethod, setPaymentMethod] = useState(initial.payment_method);
  const [restaurantId, setRestaurantId] = useState<number | null>(
    initial.restaurant_id
  );
  const [error, setError] = useState("");
  const [trimit, seTrimite] = useState(false);

  function valideazaFormular() {
    const numeTrimmed = name.trim();
    if (numeTrimmed === "") {
      return "Numele comenzii nu poate fi gol.";
    }
    if (numeTrimmed.length > 100) {
      return "Numele comenzii nu poate depăși 100 de caractere.";
    }
    if (!Number.isInteger(quantity) || quantity < QUANTITY_MIN) {
      return `Cantitatea trebuie să fie un număr întreg de cel puțin ${QUANTITY_MIN}.`;
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mesaj = valideazaFormular();
    if (mesaj) {
      setError(mesaj);
      return;
    }
    setError("");
    seTrimite(true);

    try {
      await onSubmit({
        name: name.trim(),
        quantity,
        delivered,
        payment_method: paymentMethod,
        restaurant_id: restaurantId,
      });
      if (resetDupaSalvare) {
        setName(GOL.name);
        setQuantity(GOL.quantity);
        setDelivered(GOL.delivered);
        setPaymentMethod(GOL.payment_method);
        setRestaurantId(GOL.restaurant_id);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Eroare necunoscută.";
      setError(`A apărut o eroare la adăugarea comenzii: ${message}`);
    } finally {
      seTrimite(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      data-testid="form"
    >
      <label>
        Nume:
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={1}
          maxLength={100}
          aria-invalid={Boolean(error)}
          data-testid="form-title"
        />
      </label>
      <label>
        Cantitate:
        <input
          type="number"
          value={quantity}
          onChange={(e) =>
            setQuantity(parseInt(e.target.value) || QUANTITY_MIN)
          }
          min={QUANTITY_MIN}
          aria-invalid={Boolean(error)}
          data-testid="form-quantity"
        />
      </label>
      {arataStatus && (
        <label className={styles.checkbox}>
          Livrat:
          <input
            type="checkbox"
            checked={delivered}
            onChange={(e) => setDelivered(e.target.checked)}
            data-testid="form-delivered"
          />
        </label>
      )}
      <label>
        Metoda de Plată:
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          data-testid="form-payment_method"
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Restaurant:
        <select
          value={restaurantId ?? ""}
          onChange={(e) =>
            setRestaurantId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-restaurant_id"
        >
          <option value="">Fără restaurant</option>
          {restaurante.map((restaurant) => (
            <option key={restaurant.id} value={restaurant.id}>
              {restaurant.nume}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="error" aria-live="polite" data-testid="form-error">
          {error}
        </p>
      )}
      <button type="submit" disabled={trimit} data-testid="form-submit">
        {trimit ? "Se trimite..." : submitLabel}
      </button>
    </form>
  );
}
