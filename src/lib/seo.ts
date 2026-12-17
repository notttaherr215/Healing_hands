import type { Metadata } from "next";
import { site } from "@/content/site";

// Search results cut titles at about 60 characters and descriptions at about 160. These helpers keep
// page metadata inside those limits without changing any visible copy.
const TITLE_MAX = 65;
const DESC_MAX = 158;

/** The page title, with " | Healing Hands" added only when it still fits. */
export function seoTitle(t: string): Metadata["title"] {
  return `${t} | ${site.shortName}`.length > TITLE_MAX ? { absolute: t } : t;
}

/** A description cut at a word boundary to fit search results. */
export function seoDescription(d: string): string {
  const s = d.replace(/\s+/g, " ").trim();
  if (s.length <= DESC_MAX) return s;
  const cut = s.slice(0, DESC_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–-]+$/, "")}…`;
}

/** JSON for a <script type="application/ld+json"> tag, with "<" escaped so text can never close the tag. */
export function ldJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
