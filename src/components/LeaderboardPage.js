import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { useI18n } from "../i18n";
import HomeTabs from "./HomeTabs";

const MEDALS = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function LeaderboardPage() {
  const { t, fmt } = useI18n();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/api/comments/leaderboard?limit=20")
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && err.status !== 401 && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = (data && data.leaderboard) || [];
  const max = rows.length ? rows[0].classified_comments : 0;
  const meInList = data && data.me && rows.some((r) => r.user === data.me.user);

  const renderRow = (r) => (
    <tr key={r.user} className={r.user === user.username ? "is-me" : ""}>
      <td className="pp-num pp-lb-rank">{MEDALS[r.rank] || r.rank}</td>
      <td>
        <strong>{r.user}</strong>
        {r.user === user.username && <span className="pp-pill pp-lb-you">{t("leaderboard.you")}</span>}
      </td>
      <td className="pp-lb-bar">
        <div className="pp-progress">
          <div style={{ width: `${max ? (r.classified_comments / max) * 100 : 0}%` }} />
        </div>
      </td>
      <td className="pp-num"><strong>{fmt(r.classified_comments)}</strong></td>
    </tr>
  );

  return (
    <main className="pp-container pp-page">
      <HomeTabs />
      <div className="pp-lb-head">
        <h1>{t("leaderboard.title")}</h1>
        <p className="pp-muted">{t("leaderboard.subtitle")}</p>
      </div>

      {loading && <div className="pp-center"><div className="pp-spinner" /></div>}
      {error && <div className="pp-alert pp-alert-error">{error}</div>}

      {data && !rows.length && <div className="pp-alert">{t("leaderboard.empty")}</div>}

      {rows.length > 0 && (
        <div className="pp-lb-wrap">
          <table className="pp-lb">
            <thead>
              <tr>
                <th className="pp-num">{t("leaderboard.rank")}</th>
                <th>{t("leaderboard.user")}</th>
                <th aria-hidden="true" />
                <th className="pp-num">{t("leaderboard.classified")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(renderRow)}
              {data.me && !meInList && (
                <>
                  <tr className="pp-lb-gap"><td colSpan={4}>⋯ {t("leaderboard.yourPosition")}</td></tr>
                  {renderRow(data.me)}
                </>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
