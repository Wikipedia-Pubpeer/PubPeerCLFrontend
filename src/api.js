import API_BASE_URL from "./config";
import { translate, localizeServerError } from "./i18n";

const TOKEN_KEY = "token";
const USER_KEY = "user";
const LEGACY_KEYS = ["apiKey", "nickname"];

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
  try {
    const u = JSON.parse(localStorage.getItem(USER_KEY));
    return u && u.username ? u : null;
  } catch {
    return null;
  }
};

export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({ username: user.username, group: user.group })
  );
  LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
};

let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

/**
 * Wrapper fetch: aggiunge x-api-key, parsa il JSON e gestisce i 401
 * (svuota la sessione e notifica l'AuthProvider -> redirect a /login).
 */
export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers["x-api-key"] = token;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(translate("error.unreachable"), 0);
  }

  if (res.status === 401 && auth) {
    clearSession();
    if (unauthorizedHandler) unauthorizedHandler();
    throw new ApiError(translate("error.sessionExpired"), 401);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      (data && data.error && localizeServerError(data.error)) ||
        translate("error.generic", { status: res.status }),
      res.status
    );
  }
  return data;
}
