import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { normalizeDoi } from "../utils/sanitize";
import HomeTabs from "./HomeTabs";

const PAGE_SIZE = 12;

// Il backend può restituire stringhe (vecchio formato) o oggetti con i metadati
const toItem = (x) => (typeof x === "string" ? { doi: x } : x);

const shortAuthors = (authors) => {
  if (!authors || !authors.length) return "";
  return authors.length > 3 ? `${authors.slice(0, 3).join(", ")} et al.` : authors.join(", ");
};

export default function ExplorePage() {
  const navigate = useNavigate();
  const [dois, setDois] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async (append) => {
    setLoading(true);
    setError("");
    try {
      const raw = await api(`/api/comments/random-dois/${PAGE_SIZE}?details=1`);
      const list = raw.map(toItem);
      setDois((prev) => {
        const base = append ? prev : [];
        const seen = new Set(base.map((d) => d.doi));
        return [...base, ...list.filter((d) => !seen.has(d.doi))];
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const openDoi = (e) => {
    e.preventDefault();
    const doi = normalizeDoi(search);
    if (doi) navigate(`/doi?doi=${encodeURIComponent(doi)}`);
  };

  return (
    <>
      <section className="pp-hero">
        <div className="pp-eyebrow">Annotazione dei commenti PubPeer</div>
        <h1>Scegli un articolo da classificare</h1>
        <p className="pp-muted">Apri un DOI per leggere l’intero thread e classificare ogni commento.</p>

        <form className="pp-search" onSubmit={openDoi}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="10.1038/nm.2984"
            spellCheck="false"
            aria-label="DOI"
          />
          <button type="submit" className="pp-btn pp-btn-primary">Apri</button>
        </form>
        <div className="pp-hero-actions">
          <Link to="/random" className="pp-btn pp-btn-outline">🎲 Prossimo DOI casuale</Link>
        </div>
      </section>

      <main className="pp-container">
        <HomeTabs />
        {error && <div className="pp-alert pp-alert-error">{error}</div>}

        <div className="pp-doi-grid">
          {dois.map((d) => (
            <Link key={d.doi} className="pp-doi-card" to={`/doi?doi=${encodeURIComponent(d.doi)}`}>
              <span className="pp-eyebrow">Publication</span>
              {d.title && <span className="pp-card-title">{d.title}</span>}
              {shortAuthors(d.authors) && (
                <span className="pp-muted pp-small">{shortAuthors(d.authors)}</span>
              )}
              {(d.journal || d.year) && (
                <span className="pp-small">
                  <strong>{d.journal}</strong>
                  {d.year ? <span className="pp-muted"> ({d.year})</span> : null}
                </span>
              )}
              <span className="pp-mono pp-small pp-muted">{d.doi}</span>
              <span className="pp-link-more">Apri thread →</span>
            </Link>
          ))}
        </div>

        {loading && <div className="pp-center"><div className="pp-spinner" /></div>}

        {!loading && (
          <div className="pp-center">
            <button className="pp-btn pp-btn-outline" onClick={() => load(true)}>
              Carica altri DOI
            </button>
          </div>
        )}
      </main>
    </>
  );
}
