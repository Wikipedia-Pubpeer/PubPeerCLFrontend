import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { formatDate } from "../utils/sanitize";
import CommentBody from "./CommentBody";
import ClassificationPanel from "./ClassificationPanel";

const MAX_AUTHORS = 6;

function Authors({ authors }) {
  const [all, setAll] = useState(false);
  if (!authors || !authors.length) return null;
  const hidden = authors.length - MAX_AUTHORS;
  const shown = all || hidden <= 0 ? authors : authors.slice(0, MAX_AUTHORS);
  return (
    <p className="pp-authors">
      {shown.join(", ")}
      {hidden > 0 && (
        <>
          {", "}
          <button type="button" className="pp-link-btn" onClick={() => setAll(!all)}>
            {all ? "show less" : `show ${hidden} more`}
          </button>
        </>
      )}
    </p>
  );
}

function Abstract({ text }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className="pp-abstract">
      <div className="pp-eyebrow">Abstract</div>
      <p className={open ? "" : "clamped"}>{text}</p>
      {text.length > 350 && (
        <button type="button" className="pp-link-btn" onClick={() => setOpen(!open)}>
          {open ? "Show less ▴" : "Show more ▾"}
        </button>
      )}
    </div>
  );
}

export default function DoiPage() {
  const [params] = useSearchParams();
  const doi = params.get("doi") || "";
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setData(null);
    window.scrollTo(0, 0);
    if (!doi) {
      setError("Nessun DOI specificato.");
      setLoading(false);
      return;
    }
    api(`/api/comments/by-doi?doi=${encodeURIComponent(doi)}`)
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [doi]);

  useEffect(() => {
    api("/api/comments/categories")
      .then((d) => setCategories((Array.isArray(d) ? d : d.categories) || []))
      .catch(() => {});
  }, []);

  const comments = useMemo(() => (data && data.commenti) || [], [data]);

  const stats = useMemo(() => {
    const anon = new Set(comments.map((c) => c.anon_user));
    const mineCount = comments.filter((c) =>
      (c.classifications || []).some((cl) => cl.user === user.username)
    ).length;
    const last = comments.length ? comments[comments.length - 1].comment_timestamp : "";
    return { anon: anon.size, mineCount, last };
  }, [comments, user.username]);

  const addCategory = (cat) =>
    setCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]));

  if (loading)
    return (
      <div className="pp-fullscreen">
        <div className="pp-spinner" />
        <p>Carico i commenti…</p>
      </div>
    );

  if (error)
    return (
      <main className="pp-container">
        <div className="pp-alert pp-alert-error">{error}</div>
        <p><Link to="/">← Torna a Esplora</Link></p>
      </main>
    );

  const total = comments.length;
  const progress = total ? Math.round((stats.mineCount / total) * 100) : 0;

  return (
    <>
      <section className="pp-article-head">
        <div className="pp-container">
          <div className="pp-eyebrow">Publication</div>
          {data.title ? (
            <h1 className="pp-article-title">{data.title}</h1>
          ) : (
            <h1 className="pp-mono pp-doi-title">{data.doi}</h1>
          )}
          <Authors authors={data.authors} />
          <div className="pp-article-links">
            {(data.journal || data.year) && (
              <span>
                <strong>{data.journal}</strong>
                {data.year ? <span className="pp-muted"> ({data.year})</span> : null}
              </span>
            )}
            <span className="pp-muted">
              DOI:{" "}
              <a className="pp-mono" href={`https://doi.org/${data.doi}`} target="_blank" rel="noopener noreferrer">
                {data.doi} ↗
              </a>
            </span>
            <a
              href={`https://pubpeer.com/search?q=${encodeURIComponent(data.doi)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Apri su PubPeer ↗
            </a>
            <Link to="/random" className="pp-btn pp-btn-outline pp-btn-sm">🎲 Prossimo DOI casuale</Link>
          </div>
          <p className="pp-muted">
            💬 Comments by {stats.anon} anonymous commenter{stats.anon === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <main className="pp-container pp-article-body">
        <Abstract text={data.abstract} />

        <div className="pp-stats">
          <div><span>Comments</span><strong>{data.num_commenti ?? total}</strong></div>
          <div><span>Last activity</span><strong>{formatDate(stats.last) || "—"}</strong></div>
          <div className="pp-progress-box">
            <span>Classificati da te</span>
            <strong>{stats.mineCount} / {total}</strong>
            <div className="pp-progress"><div style={{ width: `${progress}%` }} /></div>
          </div>
        </div>

        <div className="pp-eyebrow pp-section-label">{total} comments</div>

        {comments.map((c, i) => {
          const idx = c.comment_index ?? i;
          return (
            <div className="pp-row" key={c.comment_id || `${data.doi}::${idx}`}>
              <CommentBody comment={c} number={i + 1} />
              <ClassificationPanel
                doi={data.doi}
                commentIndex={idx}
                username={user.username}
                classifications={c.classifications}
                categories={categories}
                onUpdated={setData}
                onCategoryCreated={addCategory}
              />
            </div>
          );
        })}

        {!total && <div className="pp-alert">Nessun commento per questo DOI.</div>}
      </main>
    </>
  );
}
