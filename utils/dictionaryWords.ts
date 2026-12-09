import wordBank from "../WordBank.json";
import nuristaniDictionary from "../dictionary_output.json";
import type { WordData, NuristaniWordData } from "./dictionarySearch";

// URL segment for each dictionary. Kept short and stable: these are public, indexable URLs.
export type DictSlug = "dari" | "nuristani";
export const DICT_SLUGS: readonly DictSlug[] = ["dari", "nuristani"];
export const isDictSlug = (v: string): v is DictSlug => (DICT_SLUGS as readonly string[]).includes(v);

export interface WordEntry {
  word: string;
  pronunciation?: string;
  abbr?: string;
  meaning?: string; // Dari -> Nuristani dictionary
  pashto?: string; // Nuristani -> Pashto/Dari dictionary
  dari?: string;
}

export const normalizeWord = (w: string) => w.normalize("NFC").replace(/\s+/g, " ").trim();

interface Index {
  map: Map<string, WordEntry[]>;
  sorted: string[];
}

function build(slug: DictSlug): Index {
  const map = new Map<string, WordEntry[]>();
  const add = (e: WordEntry) => {
    const key = normalizeWord(e.word);
    if (!key) return;
    const list = map.get(key);
    if (list) list.push(e);
    else map.set(key, [e]);
  };
  if (slug === "dari") {
    for (const w of wordBank as WordData[]) {
      add({ word: w.Word, pronunciation: w.pronunciation?.trim(), abbr: w.ABBR?.trim(), meaning: w.Meaning?.trim() });
    }
  } else {
    for (const w of nuristaniDictionary as NuristaniWordData[]) {
      add({ word: w.Word, pronunciation: w.pronunciation?.trim(), abbr: w.ABBR?.trim(), pashto: w.pashto?.trim(), dari: w.dari?.trim() });
    }
  }
  return { map, sorted: [...map.keys()].sort((a, b) => a.localeCompare(b, "fa")) };
}

const cache: Partial<Record<DictSlug, Index>> = {};
const index = (slug: DictSlug) => (cache[slug] ??= build(slug));

export function getEntries(slug: DictSlug, word: string): WordEntry[] | undefined {
  return index(slug).map.get(normalizeWord(word));
}

/** Alphabetical neighbours, used for "related words" links. */
export function neighbours(slug: DictSlug, word: string, count = 12): string[] {
  const { sorted } = index(slug);
  const i = sorted.indexOf(normalizeWord(word));
  if (i < 0) return [];
  const start = Math.max(0, i - Math.floor(count / 2));
  return sorted.slice(start, start + count + 1).filter((w) => w !== normalizeWord(word)).slice(0, count);
}

export function allWords(slug: DictSlug): string[] {
  return index(slug).sorted;
}
