import { useState } from "react";
import { api } from "../api";
import { useI18n } from "../i18n";
import ConsensusBanner from "./ConsensusBanner";

export default function ClassificationPanel({
  doi,
  commentIndex,
  username,
  classifications,
  categories,
  onUpdated,
  onCategoryCreated,
}) {
  const { t } = useI18n();
  const mine = (classifications || []).find((c) => c.user === username);
  const [selected, setSelected] = useState("");
  const [custom, setCustom] = useState(false);
  const [customText, setCustomText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (mine) {
    return (
      <aside className="pp-class-panel done">
        <div className="pp-eyebrow">{t("class.title")}</div>
        <p className="pp-class-done">{t("class.done", { category: mine.category })}</p>
        <ConsensusBanner classifications={classifications} />
      </aside>
    );
  }

  const category = (custom ? customText : selected).trim().toLowerCase();

  const submit = async () => {
    if (!category) return;
    setBusy(true);
    setError("");
    try {
      const updated = await api("/api/comments/classify", {
        method: "POST",
        body: { doi, comment_index: commentIndex, category },
      });
      if (!categories.includes(category)) onCategoryCreated(category);
      onUpdated(updated);
    } catch (err) {
      if (err.status !== 401) setError(err.message);
      setBusy(false);
    }
  };

  return (
    <aside className="pp-class-panel">
      <div className="pp-eyebrow">{t("class.prompt")}</div>
      <ConsensusBanner classifications={classifications} />
      <div className="pp-chips">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pp-chip ${!custom && selected === cat ? "active" : ""}`}
            onClick={() => {
              setCustom(false);
              setSelected(cat);
            }}
          >
            {cat}
          </button>
        ))}
        <button
          type="button"
          className={`pp-chip pp-chip-custom ${custom ? "active" : ""}`}
          onClick={() => {
            setCustom(true);
            setSelected("");
          }}
        >
          {t("class.newCategory")}
        </button>
      </div>

      {custom && (
        <input
          className="pp-input"
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder={t("class.newPlaceholder")}
          maxLength={40}
          autoFocus
        />
      )}

      {error && <div className="pp-alert pp-alert-error">{error}</div>}

      <button
        className="pp-btn pp-btn-primary pp-btn-block"
        disabled={!category || busy}
        onClick={submit}
      >
        {busy ? t("class.submitting") : t("class.submit")}
      </button>
    </aside>
  );
}
