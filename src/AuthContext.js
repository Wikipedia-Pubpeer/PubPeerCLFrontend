import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  api,
  getToken,
  getStoredUser,
  saveSession,
  clearSession,
  setUnauthorizedHandler,
} from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Un 401 su qualsiasi chiamata protetta svuota la sessione -> redirect a /login
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  // All'avvio verifica il token salvato con GET /api/users/me
  useEffect(() => {
    let cancelled = false;
    const token = getToken();
    if (!token) {
      clearSession(); // elimina anche i vecchi dati (apiKey / nickname)
      setReady(true);
      return;
    }
    api("/api/users/me")
      .then((data) => {
        if (cancelled) return;
        const u = { username: data.user.username, group: data.user.group };
        saveSession(token, u);
        setUser(u);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 0 && getStoredUser()) {
          setUser(getStoredUser()); // server offline: mantieni la sessione
        } else {
          clearSession();
          setUser(null);
        }
      })
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const startSession = useCallback((data) => {
    const u = { username: data.user.username, group: data.user.group };
    saveSession(data.token, u);
    setUser(u);
  }, []);

  const login = useCallback(
    async (username, password) => {
      const data = await api("/api/users/login", {
        method: "POST",
        body: { username: username.trim(), password },
        auth: false,
      });
      startSession(data);
    },
    [startSession]
  );

  const register = useCallback(
    async (username, password, registrationKey) => {
      const data = await api("/api/users/register", {
        method: "POST",
        body: { username: username.trim(), password, registrationKey: registrationKey.trim() },
        auth: false,
      });
      startSession(data); // l'utente risulta già loggato
    },
    [startSession]
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
