import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import OrderForm from "../components/OrderForm.tsx";
import {
  deleteComanda,
  fetchComanda,
  fetchRestaurante,
  updateComanda,
} from "../api.js";
import { ETICHETE_PAYMENT_METHOD } from "../constants.js";
import styles from "./OrderDetaliuPage.module.css";

export default function OrderDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comanda, setComanda] = useState(null);
  const [restaurante, setRestaurante] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchComanda(id), fetchRestaurante()])
      .then(([dateComanda, dateRestaurante]) => {
        if (!ignore) {
          setComanda(dateComanda);
          setRestaurante(dateRestaurante);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSave(modificari) {
    const actualizata = await updateComanda(comanda.id, modificari);
    setComanda(actualizata);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${comanda.name}”?`)) return;
    try {
      await deleteComanda(comanda.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă...
      </p>
    );
  }
  if (error && !comanda) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Comanda nu a putut fi încărcată: {error}
        </p>
        <Link to="/">Înapoi la listă</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Înapoi la listă
      </Link>
      {editare ? (
        <>
          <h2>Editează comanda</h2>
          <OrderForm
            restaurante={restaurante}
            initial={comanda}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button
            type="button"
            className={styles.cancel}
            onClick={() => setEditare(false)}
          >
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2
            className={comanda.delivered ? styles.done : undefined}
            data-testid="detail-title"
          >
            {comanda.name}
          </h2>
          <dl className={styles.fields}>
            <dt>Restaurant</dt>
            <dd>{comanda.restaurant ?? "Fără restaurant"}</dd>
            <dt>Cantitate</dt>
            <dd>{comanda.quantity}</dd>
            <dt>Metodă de plată</dt>
            <dd>
              {ETICHETE_PAYMENT_METHOD[comanda.payment_method] ??
                comanda.payment_method}
            </dd>
            <dt>Status</dt>
            <dd>{comanda.delivered ? "Livrată" : "În livrare"}</dd>
            <dt>Creată la</dt>
            <dd>
              {new Date(comanda.created_at).toLocaleString("ro-RO")}
            </dd>
            <dt>ID</dt>
            <dd>{comanda.id}</dd>
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}
