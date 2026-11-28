export type Lang = "zh" | "en";

const STORAGE_KEY = "story-of-art-lang";

export function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

export function writeLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* private mode */
  }
}

export function textOr<T>(lang: Lang, zh: T, en: T | undefined | null): T {
  if (lang === "zh" || en == null) return zh;
  if (typeof en === "string" && en.trim() === "") return zh;
  if (Array.isArray(en) && en.length === 0) return zh;
  return en;
}
