import { useEffect, useState } from "react";
import { api } from "../api";
import { useI18n } from "../i18n";

// Barra di avanzamento globale (home): commenti con almeno una classificazione / totale
export default function ProgressOverview() {
  const { t, fmt } = useI18n();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/api/comments/stats")
      .then((d) => !cancelled && setStats(d))
      .catch((err) => !cancelled && err.status !== 401 && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <div className="pp-alert pp-alert-error">{error}</div>;
  if (!stats) return null;

  const percent = Math.min(100, stats.percent || 0);
  const done = stats.total_comments > 0 && stats.unclassified_comments === 0;

  return (
    <section className="pp-overview" aria-label={t("progress.title")}>
      <div className="pp-overview-head">
        <div className="pp-eyebrow">{t("progress.title")}</div>
        <strong className="pp-overview-pct">
          {fmt(percent, { maximumFractionDigits: 1 })}%
        </strong>
      </div>

      <div
        className="pp-progress pp-progress-lg"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label={t("progress.aria", { percent: fmt(percent, { maximumFractionDigits: 1 }) })}
      >
        <div style={{ width: `${percent}%` }} />
      </div>

      <div className="pp-overview-foot">
        <span>
          {t("progress.summary", {
            classified: fmt(stats.classified_comments),
            total: fmt(stats.total_comments),
          })}
        </span>
        <span className="pp-muted">
          {done
            ? t("progress.complete")
            : t("progress.remaining", { remaining: fmt(stats.unclassified_comments) })}
        </span>
      </div>
      {stats.dois_with_unclassified > 0 && (
        <div className="pp-muted pp-small">
          {t("progress.doisPending", {
            count: stats.dois_with_unclassified,
          })}
        </div>
      )}
    </section>
  );
}
