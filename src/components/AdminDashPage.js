import { useCallback, useEffect, useState } from "react";
import API_BASE_URL from "../config";
import "../styles/Admin.css";

const SESSION_KEY = "adminKey";

const readKey = () => {
  try {
    return sessionStorage.getItem(SESSION_KEY) || "";
  } catch {
    return "";
  }
};

const writeKey = (key) => {
  try {
    if (key) sessionStorage.setItem(SESSION_KEY, key);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* sessionStorage non disponibile: la chiave resta solo in memoria */
  }
};

class AdminError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Fetch dedicato all'admin: usa x-admin-key e NON tocca la sessione utente (nessun logout sui 401)
async function adminFetch(path, key, { method = "GET", body } = {}) {
  const headers = { "x-admin-key": key };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${API_BASE_URL}/api/admin${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new AdminError("Server non raggiungibile. Riprova più tardi.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new AdminError((data && data.error) || `Errore ${res.status}`, res.status);
  }
  return data;
}

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("it-IT", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

const randomKey = (name) => {
  const bytes = new Uint8Array(4);
  window.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const slug =
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 20) || "gruppo";
  return `${slug}_${hex}`;
};

function CopyButton({ text, label = "Copia" }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignora */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" className="pp-btn pp-btn-outline pp-btn-sm" onClick={copy}>
      {copied ? "Copiato ✓" : label}
    </button>
  );
}

function AdminLogin({ onLogin, notice }) {
  const [key, setKey] = useState("");
  const [error, setError] = useState(notice || "");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const clean = key.trim();
    try {
      await adminFetch("/login", clean, { method: "POST" });
      onLogin(clean);
    } catch (err) {
      setError(err.message || "Errore imprevisto");
      setBusy(false);
    }
  };

  return (
    <div className="pp-auth">
      <div className="pp-auth-card">
        <div className="pp-eyebrow">PubPeer Classifier</div>
        <h1>Area admin</h1>
        <p className="pp-muted">Inserisci la chiave amministratore per accedere alla dashboard.</p>

        <form onSubmit={handleSubmit} className="pp-form">
          <label>
            Chiave admin
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoComplete="off"
              spellCheck="false"
              required
            />
          </label>
          {error && <div className="pp-alert pp-alert-error">{error}</div>}
          <button type="submit" className="pp-btn pp-btn-primary pp-btn-block" disabled={busy}>
            {busy ? "Attendere…" : "Entra"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ adminKey, onLogout }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", key: "" });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [created, setCreated] = useState(null);

  const handleAuthError = useCallback(
    (err) => {
      if (err.status === 401) {
        onLogout("Chiave admin non valida. Effettua di nuovo l'accesso.");
        return true;
      }
      return false;
    },
    [onLogout]
  );

  const load = useCallback(async () => {
    try {
      setData(await adminFetch("/dashboard", adminKey));
      setError("");
    } catch (err) {
      if (!handleAuthError(err)) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminKey, handleAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const group = await adminFetch("/groups", adminKey, {
        method: "POST",
        body: { name: form.name.trim(), key: form.key.trim() },
      });
      setCreated(group);
      setForm({ name: "", key: "" });
      setShowForm(false);
      await load();
    } catch (err) {
      if (!handleAuthError(err)) setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const cls = data && data.classifications;
  const maxCount = cls && cls.byCategory.length ? cls.byCategory[0].count : 0;

  return (
    <main className="pp-container pp-page">
      <div className="pp-admin-head">
        <div>
          <div className="pp-eyebrow">Area admin</div>
          <h1>Dashboard</h1>
        </div>
        <button className="pp-btn pp-btn-outline pp-btn-sm" onClick={() => onLogout()}>
          Esci dall'area admin
        </button>
      </div>

      {loading && <div className="pp-center"><div className="pp-spinner" /></div>}
      {error && <div className="pp-alert pp-alert-error">{error}</div>}

      {data && (
        <>
          <div className="pp-stats">
            <div><span>Classificazioni totali</span><strong>{cls.total}</strong></div>
            <div><span>Commenti classificati</span><strong>{cls.classifiedComments}</strong></div>
            <div><span>Utenti registrati</span><strong>{data.users.total}</strong></div>
            <div><span>Gruppi</span><strong>{data.groups.total}</strong></div>
          </div>

          {/* ---------- Classificazioni per categoria ---------- */}
          <section className="pp-admin-section">
            <div className="pp-admin-section-head">
              <h2>Classificazioni per categoria</h2>
            </div>
            {!cls.byCategory.length ? (
              <div className="pp-alert">Nessun commento classificato.</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>Categoria</th>
                      <th className="pp-num">Classificazioni</th>
                      <th>Quota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cls.byCategory.map((c) => (
                      <tr key={c.category}>
                        <td>{c.category}</td>
                        <td className="pp-num"><strong>{c.count}</strong></td>
                        <td style={{ width: "35%" }}>
                          <div className="pp-progress">
                            <div style={{ width: `${(c.count / maxCount) * 100}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ---------- Gruppi ---------- */}
          <section className="pp-admin-section">
            <div className="pp-admin-section-head">
              <h2>Gruppi</h2>
              {!showForm && (
                <button
                  className="pp-btn pp-btn-primary pp-btn-sm"
                  onClick={() => { setShowForm(true); setCreated(null); setFormError(""); }}
                >
                  + Crea nuovo gruppo
                </button>
              )}
            </div>

            {created && (
              <div className="pp-admin-newkey">
                <div className="pp-eyebrow">Gruppo creato</div>
                <p className="pp-class-done">"{created.name}" è pronto: consegna questa chiave agli utenti.</p>
                <div className="pp-admin-newkey-row">
                  <code>{created.key}</code>
                  <CopyButton text={created.key} label="Copia chiave" />
                </div>
              </div>
            )}

            {showForm && (
              <div className="pp-admin-card">
                <form onSubmit={handleCreate} className="pp-form">
                  <div className="pp-admin-form-grid">
                    <label>
                      Nome del gruppo
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        maxLength={60}
                        autoComplete="off"
                        required
                      />
                    </label>
                    <label>
                      Chiave di registrazione
                      <div className="pp-admin-keyrow">
                        <input
                          type="text"
                          value={form.key}
                          onChange={(e) => setForm({ ...form, key: e.target.value })}
                          autoComplete="off"
                          spellCheck="false"
                          placeholder="Lascia vuoto per generarla"
                        />
                        <button
                          type="button"
                          className="pp-btn pp-btn-outline pp-btn-sm"
                          onClick={() => setForm({ ...form, key: randomKey(form.name) })}
                        >
                          Genera
                        </button>
                      </div>
                      <span className="pp-admin-hint">Minimo 4 caratteri. Se vuota, la crea il server.</span>
                    </label>
                  </div>
                  {formError && <div className="pp-alert pp-alert-error">{formError}</div>}
                  <div className="pp-admin-actions">
                    <button type="submit" className="pp-btn pp-btn-primary" disabled={creating}>
                      {creating ? "Creazione…" : "Crea gruppo"}
                    </button>
                    <button
                      type="button"
                      className="pp-btn pp-btn-outline"
                      onClick={() => { setShowForm(false); setFormError(""); }}
                    >
                      Annulla
                    </button>
                  </div>
                </form>
              </div>
            )}

            {!data.groups.list.length ? (
              <div className="pp-alert">Nessun gruppo.</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Chiave</th>
                      <th className="pp-num">Utenti</th>
                      <th>Creato il</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.groups.list.map((g) => (
                      <tr key={`${g.source}:${g.name}`}>
                        <td>
                          <strong>{g.name}</strong>{" "}
                          {g.source === "env" && <span className="pp-pill">.env</span>}
                        </td>
                        <td>
                          <span className="pp-table-key">
                            <span className="pp-mono">{g.key}</span>
                            <CopyButton text={g.key} />
                          </span>
                        </td>
                        <td className="pp-num">{g.users}</td>
                        <td className="pp-muted">{fmtDate(g.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ---------- Utenti ---------- */}
          <section className="pp-admin-section">
            <div className="pp-admin-section-head">
              <h2>Utenti registrati ({data.users.total})</h2>
            </div>
            {!data.users.list.length ? (
              <div className="pp-alert">Nessun utente registrato.</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Gruppo</th>
                      <th>Registrato il</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.list.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.username}</strong></td>
                        <td>{u.group}</td>
                        <td className="pp-muted">{fmtDate(u.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default function AdminDashPage() {
  const [adminKey, setAdminKey] = useState(readKey);
  const [notice, setNotice] = useState("");

  const logout = useCallback((msg) => {
    writeKey("");
    setNotice(typeof msg === "string" ? msg : "");
    setAdminKey("");
  }, []);

  const handleLogin = (key) => {
    writeKey(key);
    setNotice("");
    setAdminKey(key);
  };

  return adminKey ? (
    <Dashboard adminKey={adminKey} onLogout={logout} />
  ) : (
    <AdminLogin onLogin={handleLogin} notice={notice} />
  );
}