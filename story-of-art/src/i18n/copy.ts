import { getChapter } from "../data/chapters";
import { boundaries, comparisons, glossary, museums } from "../data/derivatives";
import { parts, site } from "../data/meta";
import type { Chapter, Work } from "../data/types";
import { getWork } from "../data/works";
import { chapters1 } from "./en/chapters-1";
import { chapters2 } from "./en/chapters-2";
import { chapters3 } from "./en/chapters-3";
import { chapters4 } from "./en/chapters-4";
import {
  boundariesEn,
  comparisonsEn,
  glossaryEn,
  museumNamesEn,
  partsEn,
  siteEn,
} from "./en/site";
import { works1 } from "./en/works-1";
import { works2 } from "./en/works-2";
import { textOr, type Lang } from "./locale";
import type { ChapterText, WorkText } from "./types";

const enChapters: Record<string, ChapterText> = {
  ...chapters1,
  ...chapters2,
  ...chapters3,
  ...chapters4,
};

const enWorks: Record<string, WorkText> = { ...works1, ...works2 };

function overlay<T extends object>(base: T, extra: Partial<T> | undefined): T {
  if (!extra) return base;
  const next = { ...base };
  for (const key of Object.keys(extra) as (keyof T)[]) {
    const value = extra[key];
    if (value == null) continue;
    if (typeof value === "string" && value.trim() === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    next[key] = value as T[keyof T];
  }
  return next;
}

export function chapterText(id: string, lang: Lang): Chapter {
  const zh = getChapter(id);
  if (lang === "zh") return zh;
  return overlay(zh, enChapters[id]);
}

export function workText(id: string, lang: Lang): Work {
  const zh = getWork(id);
  if (lang === "zh") return zh;
  return overlay(zh, enWorks[id]);
}

export function partText(id: number, lang: Lang) {
  const zh = parts.find((part) => part.id === id);
  if (!zh || lang === "zh") return zh;
  return { ...zh, ...partsEn[id] };
}

export function allParts(lang: Lang) {
  return parts.map((part) =>
    lang === "zh" ? part : { ...part, ...partsEn[part.id] },
  );
}

export function siteText(lang: Lang) {
  if (lang === "zh") {
    return {
      title: site.title,
      subtitle: site.subtitle,
      bookTitle: "艺术的故事",
      description:
        "贡布里希《艺术的故事》入门导读：章章浓缩、作品看图、练习与衍生学习。",
    };
  }
  return siteEn;
}

export function comparisonText(lang: Lang) {
  if (lang === "zh") return comparisons;
  return comparisons.map((item, index) => ({
    ...item,
    title: textOr(lang, item.title, comparisonsEn[index]?.title),
    prompt: textOr(lang, item.prompt, comparisonsEn[index]?.prompt),
  }));
}

export function glossaryText(lang: Lang) {
  if (lang === "zh") return glossary;
  return glossary.map((item, index) => ({
    term: textOr(lang, item.term, glossaryEn[index]?.term),
    def: textOr(lang, item.def, glossaryEn[index]?.def),
  }));
}

export function boundaryText(lang: Lang) {
  if (lang === "zh") return boundaries;
  return boundaries.map((item, index) => textOr(lang, item, boundariesEn[index]));
}

export function museumText(lang: Lang) {
  if (lang === "zh") return museums;
  return museums.map((item, index) => ({
    ...item,
    name: textOr(lang, item.name, museumNamesEn[index]),
  }));
}
