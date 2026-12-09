"use client";

import { useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";
import Gallery, { GalleryItem } from "../_components/Gallery";

export interface HistoricalFigure {
  id: string;
  imageUrl: string;
  caption: { en: string; prs: string; ps: string; nr: string };
  era: string;
  createdAt: { seconds: number } | null;
}

const ALL_LABEL: Record<string, string> = {
  en: "All eras",
  prs: "همه دوره‌ها",
  ps: "ټول دورونه",
  nr: "ټول دورونه",
};

// "late Malik …" → "Late Malik …" (English captions only; Arabic script has no case).
const tidyEn = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const eraLabel = (era: string) => era.replace(/(\d)-(\d|P)/g, "$1–$2");

export default function HistoricalFiguresClient({ figures }: { figures: HistoricalFigure[] }) {
  const { state } = useAppContext();
  const { language: lang } = state;
  const [activeEra, setActiveEra] = useState<string | null>(null);

  // The data has at least one person entered twice (same name, same era).
  const unique = useMemo(() => {
    const seen = new Set<string>();
    return figures.filter((f) => {
      const key = `${f.era}|${(f.caption.en || f.caption.prs || "").trim().toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [figures]);

  const eras = useMemo(() => {
    const list: string[] = [];
    for (const f of unique) if (f.era && !list.includes(f.era)) list.push(f.era);
    return list;
  }, [unique]);

  const shown = activeEra ? unique.filter((f) => f.era === activeEra) : unique;
  const items: GalleryItem[] = shown.map((f) => {
    const raw = f.caption[lang] || f.caption.en || f.caption.prs || "";
    const caption = lang === "en" ? tidyEn(raw) : raw;
    return { id: f.id, src: f.imageUrl, caption, alt: caption };
  });

  return (
    <>
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">
          <h1>{phrases.historicalFiguresTitle[lang]}</h1>
          <p className="lede">{phrases.erasSectionDesc[lang]}</p>
        </div>
      </section>

      <div className="dict-results" style={{ maxWidth: 1120 }}>
        {eras.length > 0 && (
          <div className="dict-tabs flex-wrap" role="group" aria-label={ALL_LABEL[lang] || ALL_LABEL.en}>
            <button type="button" aria-pressed={activeEra === null} className={activeEra === null ? "is-active" : ""} onClick={() => setActiveEra(null)}>
              {ALL_LABEL[lang] || ALL_LABEL.en}
            </button>
            {eras.map((era) => (
              <button
                type="button"
                key={era}
                aria-pressed={activeEra === era}
                className={activeEra === era ? "is-active" : ""}
                onClick={() => setActiveEra(era)}
              >
                <span dir="ltr">{eraLabel(era)}</span>
              </button>
            ))}
          </div>
        )}

        {/* key resets paging when the era filter changes */}
        <Gallery key={activeEra ?? "all"} items={items} portrait />
      </div>
    </>
  );
}
