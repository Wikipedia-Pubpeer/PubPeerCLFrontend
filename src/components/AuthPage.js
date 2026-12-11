import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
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
      setError(err.message || "Errore imprevisto");
      setBusy(false);
    }
  };

  return (
    <div className="pp-auth">
      <div className="pp-auth-card">
        <div className="pp-eyebrow">PubPeer Classifier</div>
        <h1>{isRegister ? "Crea il tuo account" : "Accedi"}</h1>
        <p className="pp-muted">
          {isRegister
            ? "Inserisci la chiave di gruppo fornita dagli amministratori del progetto."
            : "Inserisci le tue credenziali per iniziare ad annotare."}
        </p>

        <form onSubmit={handleSubmit} className="pp-form">
          <label>
            Username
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
            Password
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
              Chiave di registrazione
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
            {busy ? "Attendere…" : isRegister ? "Registrati" : "Accedi"}
          </button>
        </form>

        <p className="pp-auth-switch">
          {isRegister ? (
            <>Hai già un account? <Link to="/login">Accedi</Link></>
          ) : (
            <>Prima volta qui? <Link to="/register">Registrati</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
