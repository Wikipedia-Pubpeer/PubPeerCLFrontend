import { useMemo } from "react";
import { useI18n } from "../i18n";
import { computeConsensus } from "../utils/consensus";

// Stato di consenso del commento: mostrato sopra i controlli di classificazione
export default function ConsensusBanner({ classifications }) {
  const { t } = useI18n();
  const c = useMemo(() => computeConsensus(classifications), [classifications]);

  return (
    <div className={`pp-consensus is-${c.status}`} role="status">
      <div className="pp-consensus-label">{t("consensus.label")}</div>
      {c.status === "none" && <p>{t("consensus.none")}</p>}
      {c.status === "single" && (
        <p>
          {t("consensus.single")} <strong>{c.categories[0]}</strong>{" "}
          <span className="pp-muted pp-small">
            ({t("consensus.votesOf", { count: c.total, top: c.top })})
          </span>
        </p>
      )}
      {c.status === "tie" && (
        <>
          <p>{t("consensus.tie")}</p>
          <div className="pp-consensus-tags">
            {c.categories.map((cat) => (
              <strong key={cat}>{cat}</strong>
            ))}
          </div>
          <span className="pp-muted pp-small">
            ({t("consensus.votesEach", { count: c.top })})
          </span>
        </>
      )}
    </div>
  );
}
