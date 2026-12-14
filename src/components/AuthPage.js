import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useI18n } from "../i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [registrationKey, setRegistrationKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(username, password, registrationKey);
      else await login(username, password);
      navigate("/", { replace: true });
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
        <h1>{isRegister ? t("auth.register.title") : t("auth.login.title")}</h1>
        <p className="pp-muted">
          {isRegister ? t("auth.register.subtitle") : t("auth.login.subtitle")}
        </p>

        <form onSubmit={handleSubmit} className="pp-form">
          <label>
            {t("auth.username")}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              spellCheck="false"
              minLength={2}
              required
            />
          </label>
          <label>
            {t("auth.password")}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={isRegister ? 4 : undefined}
              required
            />
          </label>
          {isRegister && (
            <label>
              {t("auth.registrationKey")}
              <input
                type="text"
                value={registrationKey}
                onChange={(e) => setRegistrationKey(e.target.value)}
                autoComplete="off"
                spellCheck="false"
                required
              />
            </label>
          )}
          {error && <div className="pp-alert pp-alert-error">{error}</div>}
          <button type="submit" className="pp-btn pp-btn-primary pp-btn-block" disabled={busy}>
            {busy ? t("auth.busy") : isRegister ? t("auth.submit.register") : t("auth.submit.login")}
          </button>
        </form>

        <p className="pp-auth-switch">
          {isRegister ? (
            <>{t("auth.haveAccount")} <Link to="/login">{t("auth.signInLink")}</Link></>
          ) : (
            <>{t("auth.firstTime")} <Link to="/register">{t("auth.signUpLink")}</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
