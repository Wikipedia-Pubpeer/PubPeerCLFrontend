import { useCallback, useEffect, useState } from "react";
import API_BASE_URL from "../config";
import { getLocale, localizeServerError, translate, useI18n } from "../i18n";
import LanguageSwitcher from "./LanguageSwitcher";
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
    throw new AdminError(translate("error.unreachable"), 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new AdminError(
      (data && data.error && localizeServerError(data.error)) ||
        translate("error.generic", { status: res.status }),
      res.status
    );
  }
  return data;
}

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString(getLocale(), { day: "2-digit", month: "short", year: "numeric" })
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

function CopyButton({ text, label }) {
  const { t } = useI18n();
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
      {copied ? t("admin.copied") : label || t("admin.copy")}
    </button>
  );
}

function AdminLogin({ onLogin, notice }) {
  const { t } = useI18n();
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
      setError(err.message || t("error.unexpected"));
      setBusy(false);
    }
  };

  return (
    <div className="pp-auth">
      <LanguageSwitcher className="pp-lang-floating" />
      <div className="pp-auth-card">
        <div className="pp-eyebrow">PubPeer Classifier</div>
        <h1>{t("admin.title")}</h1>
        <p className="pp-muted">{t("admin.loginSubtitle")}</p>

        <form onSubmit={handleSubmit} className="pp-form">
          <label>
            {t("admin.keyLabel")}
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
            {busy ? t("auth.busy") : t("admin.enter")}
          </button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ adminKey, onLogout }) {
  const { t } = useI18n();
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
        onLogout(translate("admin.invalidKeyRelogin"));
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
          <div className="pp-eyebrow">{t("admin.title")}</div>
          <h1>{t("admin.dashboard")}</h1>
        </div>
        <div className="pp-admin-head-actions">
          <LanguageSwitcher />
          <button className="pp-btn pp-btn-outline pp-btn-sm" onClick={() => onLogout()}>
            {t("admin.exit")}
          </button>
        </div>
      </div>

      {loading && <div className="pp-center"><div className="pp-spinner" /></div>}
      {error && <div className="pp-alert pp-alert-error">{error}</div>}

      {data && (
        <>
          <div className="pp-stats">
            <div><span>{t("admin.stat.totalClassifications")}</span><strong>{cls.total}</strong></div>
            <div><span>{t("admin.stat.classifiedComments")}</span><strong>{cls.classifiedComments}</strong></div>
            <div><span>{t("admin.stat.users")}</span><strong>{data.users.total}</strong></div>
            <div><span>{t("admin.stat.groups")}</span><strong>{data.groups.total}</strong></div>
          </div>

          {/* ---------- Classificazioni per categoria ---------- */}
          <section className="pp-admin-section">
            <div className="pp-admin-section-head">
              <h2>{t("admin.byCategory")}</h2>
            </div>
            {!cls.byCategory.length ? (
              <div className="pp-alert">{t("admin.noneClassified")}</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>{t("admin.col.category")}</th>
                      <th className="pp-num">{t("admin.col.classifications")}</th>
                      <th>{t("admin.col.share")}</th>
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
              <h2>{t("admin.groups")}</h2>
              {!showForm && (
                <button
                  className="pp-btn pp-btn-primary pp-btn-sm"
                  onClick={() => { setShowForm(true); setCreated(null); setFormError(""); }}
                >
                  {t("admin.createGroup")}
                </button>
              )}
            </div>

            {created && (
              <div className="pp-admin-newkey">
                <div className="pp-eyebrow">{t("admin.groupCreated")}</div>
                <p className="pp-class-done">{t("admin.groupReady", { name: created.name })}</p>
                <div className="pp-admin-newkey-row">
                  <code>{created.key}</code>
                  <CopyButton text={created.key} label={t("admin.copyKey")} />
                </div>
              </div>
            )}

            {showForm && (
              <div className="pp-admin-card">
                <form onSubmit={handleCreate} className="pp-form">
                  <div className="pp-admin-form-grid">
                    <label>
                      {t("admin.groupName")}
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
                      {t("admin.regKey")}
                      <div className="pp-admin-keyrow">
                        <input
                          type="text"
                          value={form.key}
                          onChange={(e) => setForm({ ...form, key: e.target.value })}
                          autoComplete="off"
                          spellCheck="false"
                          placeholder={t("admin.keyPlaceholder")}
                        />
                        <button
                          type="button"
                          className="pp-btn pp-btn-outline pp-btn-sm"
                          onClick={() => setForm({ ...form, key: randomKey(form.name) })}
                        >
                          {t("admin.generate")}
                        </button>
                      </div>
                      <span className="pp-admin-hint">{t("admin.keyHint")}</span>
                    </label>
                  </div>
                  {formError && <div className="pp-alert pp-alert-error">{formError}</div>}
                  <div className="pp-admin-actions">
                    <button type="submit" className="pp-btn pp-btn-primary" disabled={creating}>
                      {creating ? t("admin.creating") : t("admin.create")}
                    </button>
                    <button
                      type="button"
                      className="pp-btn pp-btn-outline"
                      onClick={() => { setShowForm(false); setFormError(""); }}
                    >
                      {t("admin.cancel")}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {!data.groups.list.length ? (
              <div className="pp-alert">{t("admin.noGroups")}</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>{t("admin.col.name")}</th>
                      <th>{t("admin.col.key")}</th>
                      <th className="pp-num">{t("admin.col.users")}</th>
                      <th>{t("admin.col.createdAt")}</th>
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
              <h2>{t("admin.usersTitle", { total: data.users.total })}</h2>
            </div>
            {!data.users.list.length ? (
              <div className="pp-alert">{t("admin.noUsers")}</div>
            ) : (
              <div className="pp-table-wrap">
                <table className="pp-table">
                  <thead>
                    <tr>
                      <th>{t("admin.col.username")}</th>
                      <th>{t("admin.col.group")}</th>
                      <th>{t("admin.col.registeredAt")}</th>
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