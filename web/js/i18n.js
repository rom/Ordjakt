// Internationalisation: flat JSON dictionaries web/i18n/<lang>.json (UI and
// help) and web/i18n/film.<lang>.json (film subtitles), "{name}"
// placeholders, English fallback.
export const LANGS = ['en', 'sv', 'de', 'it'];
export const LOCALES = { en: 'en-GB', sv: 'sv-SE', de: 'de-DE', it: 'it-IT' };
const dicts = {};
let lang = 'en';
const listeners = new Set();

async function getJSON(url) {
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}

export async function loadLanguages() {
  await Promise.all(LANGS.map(async (l) => {
    const [ui, film] = await Promise.all([getJSON(`i18n/${l}.json`), getJSON(`i18n/film.${l}.json`)]);
    dicts[l] = { ...film, ...ui };
  }));
}
/** for node tests */
export function _setDict(l, d) { dicts[l] = d; }

/** The first of the browser's languages the game has, then the server's
 *  default, then English. */
export function detectLanguage(server, wanted = navigator.languages || [navigator.language]) {
  for (const l of [...wanted, server]) {
    const s = String(l).slice(0, 2).toLowerCase();
    if (LANGS.includes(s)) return s;
  }
  return 'en';
}
export function setLanguage(l) {
  if (!LANGS.includes(l)) l = 'en';
  lang = l;
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  listeners.forEach((f) => f(l));
}
export const getLanguage = () => lang;
export const onLanguage = (f) => { listeners.add(f); return () => listeners.delete(f); };

/** Translate a key with {placeholders}. Falls back to English, then the key. */
export function t(key, params) {
  let s = (dicts[lang] && dicts[lang][key]) ?? (dicts.en && dicts.en[key]) ?? key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? params[k] : m));
  return s;
}
export const has = (key) => !!(dicts[lang] && dicts[lang][key]) || !!(dicts.en && dicts.en[key]);
export const num = (n) => new Intl.NumberFormat(LOCALES[lang]).format(n);
export const dateFmt = (d) => new Intl.DateTimeFormat(LOCALES[lang], { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(d));
