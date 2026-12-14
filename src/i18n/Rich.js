import { useI18n } from "./index";

// Rende una chiave di traduzione che contiene <b>…</b> senza dangerouslySetInnerHTML
export default function Rich({ k }) {
  const { t } = useI18n();
  return t(k)
    .split(/(<b>.*?<\/b>)/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("<b>") ? <strong key={i}>{part.slice(3, -4)}</strong> : part
    );
}
