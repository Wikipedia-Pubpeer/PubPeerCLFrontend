import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { useI18n } from "../i18n";
import { formatDate } from "../utils/sanitize";
import CommentBody from "./CommentBody";
import ClassificationPanel from "./ClassificationPanel";

const MAX_AUTHORS = 6;

function Authors({ authors }) {
  const { t } = useI18n();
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
            {all ? t("doi.authorsLess") : t("doi.authorsMore", { count: hidden })}
          </button>
        </>
      )}
    </p>
  );
}

function Abstract({ text }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className="pp-abstract">
      <div className="pp-eyebrow">{t("doi.abstract")}</div>
      <p className={open ? "" : "clamped"}>{text}</p>
      {text.length > 350 && (
        <button type="button" className="pp-link-btn" onClick={() => setOpen(!open)}>
          {open ? t("doi.abstractLess") : t("doi.abstractMore")}
        </button>
      )}
    </div>
  );
}

export default function DoiPage() {
  const [params] = useSearchParams();
  const doi = params.get("doi") || "";
  const { user } = useAuth();
  const { t, lang } = useI18n();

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
        <p>{t("doi.loading")}</p>
      </div>
    );

  if (!doi || error)
    return (
      <main className="pp-container">
        <div className="pp-alert pp-alert-error">{error || t("doi.none")}</div>
        <p><Link to="/">{t("doi.backToExplore")}</Link></p>
      </main>
    );

  const total = comments.length;
  const progress = total ? Math.round((stats.mineCount / total) * 100) : 0;

  return (
    <>
      <section className="pp-article-head">
        <div className="pp-container">
          <div className="pp-eyebrow">{t("doi.publication")}</div>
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
              {t("doi.openOnPubpeer")}
            </a>
            <Link to="/random" className="pp-btn pp-btn-outline pp-btn-sm">{t("explore.nextRandom")}</Link>
          </div>
          <p className="pp-muted">
            {t("doi.commentsBy", { count: stats.anon })}
          </p>
        </div>
      </section>

      <main className="pp-container pp-article-body">
        <Abstract text={data.abstract} />

        <div className="pp-stats">
          <div><span>{t("doi.stat.comments")}</span><strong>{data.num_commenti ?? total}</strong></div>
          <div><span>{t("doi.stat.lastActivity")}</span><strong>{formatDate(stats.last, lang) || "—"}</strong></div>
          <div className="pp-progress-box">
            <span>{t("doi.stat.mine")}</span>
            <strong>{stats.mineCount} / {total}</strong>
            <div className="pp-progress"><div style={{ width: `${progress}%` }} /></div>
          </div>
        </div>

        <div className="pp-eyebrow pp-section-label">{t("doi.commentsLabel", { count: total })}</div>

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

        {!total && <div className="pp-alert">{t("doi.noComments")}</div>}
      </main>
    </>
  );
}
