import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import CommentBody from "./CommentBody";
import HomeTabs from "./HomeTabs";

export default function MyClassificationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/api/comments/my-classifications")
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const comments = useMemo(() => (data && data.comments) || [], [data]);
  const cats = useMemo(
    () => [...new Set(comments.flatMap((c) => (c.my_classifications || []).map((m) => m.category)))].sort(),
    [comments]
  );
  const shown = filter
    ? comments.filter((c) => (c.my_classifications || []).some((m) => m.category === filter))
    : comments;

  return (
    <main className="pp-container pp-page">
      <HomeTabs />
      {loading && <div className="pp-center"><div className="pp-spinner" /></div>}
      {error && <div className="pp-alert pp-alert-error">{error}</div>}

      {data && (
        <>
          <div className="pp-stats">
            <div><span>Commenti classificati</span><strong>{data.total_comments}</strong></div>
            <div><span>DOI</span><strong>{data.total_dois}</strong></div>
            <div>
              <span>Filtra per categoria</span>
              <select className="pp-input" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">Tutte</option>
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {!shown.length && <div className="pp-alert">Nessun commento classificato.</div>}

          {shown.map((c) => (
            <div className="pp-row" key={`${c.doi}::${c.comment_index}`}>
              <CommentBody comment={c} number={c.comment_index + 1} />
              <aside className="pp-class-panel done">
                <div className="pp-eyebrow">La tua classificazione</div>
                {(c.my_classifications || []).map((m, i) => (
                  <p key={i} className="pp-class-done">"{m.category}"</p>
                ))}
                <Link to={`/doi?doi=${encodeURIComponent(c.doi)}`} className="pp-link-more pp-mono pp-small">
                  {c.doi} →
                </Link>
              </aside>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
