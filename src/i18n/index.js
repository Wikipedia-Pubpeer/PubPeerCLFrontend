import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "./en";
import it from "./it";

const DICTS = { en, it };
export const LANGS = [
  { code: "en", short: "EN", label: "English", locale: "en-GB" },
  { code: "it", short: "IT", label: "Italiano", locale: "it-IT" },
];
export const DEFAULT_LANG = "en";
const STORAGE_KEY = "lang";

const readStoredLang = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return DICTS[v] ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
};

// Lingua corrente anche fuori da React (api.js, utils): tenuta sincronizzata dal provider
let currentLang = readStoredLang();
export const getLang = () => currentLang;
export const getLocale = (lang = currentLang) =>
  (LANGS.find((l) => l.code === lang) || LANGS[0]).locale;

const interpolate = (str, params) =>
  str.replace(/\{(\w+)\}/g, (m, name) => (params && params[name] !== undefined ? params[name] : m));

export function translate(key, params, lang = currentLang) {
  const dict = DICTS[lang] || DICTS[DEFAULT_LANG];
  let k = key;
  if (params && typeof params.count === "number") {
    const plural = `${key}_${params.count === 1 ? "one" : "other"}`;
    if (plural in dict || plural in DICTS[DEFAULT_LANG]) k = plural;
  }
  const str = dict[k] ?? DICTS[DEFAULT_LANG][k] ?? key;
  return interpolate(str, params);
}

// Il backend risponde in italiano: riconosce il testo esatto e lo ritraduce
const SERVER_MESSAGE_TO_KEY = Object.fromEntries(
  Object.entries(it)
    .filter(([k]) => k.startsWith("server."))
    .map(([k, v]) => [v, k])
);
export const localizeServerError = (message, lang = currentLang) =>
  SERVER_MESSAGE_TO_KEY[message] ? translate(SERVER_MESSAGE_TO_KEY[message], undefined, lang) : message;

export const formatNumber = (n, lang = currentLang, opts) =>
  new Intl.NumberFormat(getLocale(lang), opts).format(n);

// ---------------------------------------------------------------------------
const I18nContext = createContext(null);
export const useI18n = () => useContext(I18nContext);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const setLang = useCallback((next) => {
    if (!DICTS[next]) return;
    currentLang = next;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* localStorage non disponibile: la preferenza vale solo per la sessione */
    }
  }, []);

  useEffect(() => {
    currentLang = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, params) => translate(key, params, lang),
      fmt: (n, opts) => formatNumber(n, lang, opts),
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
