import DOMPurify from "dompurify";
import { getLocale } from "../i18n";

// Tutti i link nei commenti si aprono in una nuova scheda in sicurezza
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("href")) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer nofollow");
  }
});

export const sanitizeHtml = (html) =>
  DOMPurify.sanitize(html || "", { ADD_ATTR: ["target"] });

export const formatDate = (ts, lang) => {
  if (!ts) return "";
  const m = String(ts).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  const d = m
    ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]))
    : new Date(ts);
  if (isNaN(d)) return String(ts);
  return d.toLocaleString(getLocale(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
};

export const normalizeDoi = (input) =>
  String(input || "")
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "")
    .trim();
