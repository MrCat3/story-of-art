import type { Chapter, Work } from "../data/types";

/** Translatable chapter fields. Paragraph count must match the Chinese source so image inserts stay aligned. */
export type ChapterText = Pick<
  Chapter,
  | "title"
  | "when"
  | "teaser"
  | "prior"
  | "conflict"
  | "revision"
  | "paragraphs"
  | "hinge"
  | "exercise"
  | "marks"
>;

export type WorkText = Pick<
  Work,
  "title" | "artist" | "year" | "place" | "context" | "style" | "inBook"
>;

export type PartText = {
  title: string;
  subtitle: string;
  blurb: string;
};

export type SiteText = {
  title: string;
  subtitle: string;
  bookTitle: string;
  description: string;
};

export type ComparisonText = { title: string; prompt: string };
export type GlossaryText = { term: string; def: string };
export type GlossPair = [string, string];
