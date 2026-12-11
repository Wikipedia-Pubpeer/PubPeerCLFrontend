import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api";

export default function RandomRedirect() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/api/comments/random")
      .then((data) => {
        if (!cancelled)
          navigate(`/doi?doi=${encodeURIComponent(data.doi)}`, { replace: true });
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (error)
    return (
      <main className="pp-container">
        <div className="pp-alert pp-alert-error">{error}</div>
        <p><Link to="/">← Torna a Esplora</Link></p>
      </main>
    );
  return (
    <div className="pp-fullscreen">
      <div className="pp-spinner" />
      <p>Cerco un DOI casuale…</p>
    </div>
  );
}
