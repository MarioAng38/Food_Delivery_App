import { API_URL, COMENZI_RESOURCE } from "./constants.js";

const TOKEN_KEY = "fooddelivery_token";

// Token-ul stă în localStorage pentru simplitate; un cookie httpOnly ar fi mai sigur
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  //204 No Content
  return res.status === 204 ? null : res.json();
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

export function fetchComenzi() {
  return request(COMENZI_RESOURCE);
}

export function fetchComanda(id) {
  return request(`${COMENZI_RESOURCE}/${id}`);
}
export function fetchRestaurante() {
  return request("/restaurante");
}

export function createComanda(comanda) {
  return request(COMENZI_RESOURCE, {
    method: "POST",
    body: JSON.stringify(comanda),
  });
}

export function updateComanda(id, changes) {
  return request(`${COMENZI_RESOURCE}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteComanda(id) {
  return request(`${COMENZI_RESOURCE}/${id}`, {
    method: "DELETE",
  });
}
