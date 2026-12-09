"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";
import { Locale } from "@/utils/locales";
import { trackSession, trackPageVisit, trackButtonClick } from "@/utils/analytics";

export interface Article {
  id: string;
  name: string;
  nameEn: string;
  author: string;
  authorEn: string;
  language: string;
}

const LANG_LABEL_KEY: Record<string, keyof typeof phrases> = {
  en: "english",
  prs: "farsi",
  ps: "pashto",
  nr: "nuristani",
};

// Sort key that keeps numbered series in order: "Part two" < "Part ten" < "Last Part".
const PART_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6,
};
function seriesSortKey(title: string): string {
  return title
    .replace(/\blast part\b/i, "part 999")
    .replace(/\bpart (\w+)/i, (m, w: string) => {
      const n = PART_WORDS[w.toLowerCase()] ?? (Number.isFinite(+w) ? +w : null);
      return n == null ? m : `part ${String(n).padStart(3, "0")}`;
    });
}
const tidy = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

type SortMode = "featured" | "az";

export default function ArticlesListClient({ articles }: { articles: Article[] }) {
  const { state } = useAppContext();
  const { language: lang } = state;
  const params = useParams();
  const locale = params.locale as Locale;

  const [q, setQ] = useState("");
  const [filterLang, setFilterLang] = useState("all");
  const [sort, setSort] = useState<SortMode>("featured");

  useEffect(() => {
    trackSession();
    trackPageVisit("articles-list");
  }, []);

  const filtered = useMemo(() => {
    // "featured" keeps the order set in the admin panel (Firestore `order`).
    let list =
      sort === "az"
        ? [...articles].sort((a, b) => {
            const an = seriesSortKey(lang === "en" ? a.nameEn || a.name : a.name);
            const bn = seriesSortKey(lang === "en" ? b.nameEn || b.name : b.name);
            return an.localeCompare(bn, lang === "en" ? "en" : "fa");
          })
        : [...articles];
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter((a) => {
        const title = (lang === "en" ? a.nameEn : a.name).toLowerCase();
        const author = (lang === "en" ? a.authorEn : a.author).toLowerCase();
        return title.includes(needle) || author.includes(needle);
      });
    }
    if (filterLang !== "all") {
      list = list.filter((a) => a.language === filterLang);
    }
    return list;
  }, [articles, q, filterLang, lang, sort]);

  return (
    <>
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">

          <h1>{phrases.articleList[lang]}</h1>
        </div>
      </section>

      <div className="dict-results" style={{ maxWidth: 1080 }}>
        <div className="list-toolbar">
          <div className="list-search">
            <input
              type="search"
              dir="auto"
              aria-label={phrases.searchArticlePlaceholder[lang]}
              placeholder={phrases.searchArticlePlaceholder[lang]}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <span className="icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="11" cy="11" r="7" strokeWidth={2} />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.3-4.3" />
              </svg>
            </span>
          </div>
          <select
            className="px-4 py-3 rounded-[9px] border-[1.5px] border-(--line) bg-(--surface) text-[0.95rem]"
            aria-label={phrases.sortBy[lang]}
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
          >
            <option value="featured">{phrases.sortFeatured[lang]}</option>
            <option value="az">{phrases.sortAZ[lang]}</option>
          </select>
          <select
            className="px-4 py-3 rounded-[9px] border-[1.5px] border-(--line) bg-(--surface) text-[0.95rem]"
            aria-label={phrases.language[lang]}
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value)}
          >
            <option value="all">{phrases.allLangs[lang]}</option>
            <option value="en">{phrases.english[lang]}</option>
            <option value="prs">{phrases.farsi[lang]}</option>
            <option value="ps">{phrases.pashto[lang]}</option>
            <option value="nr">{phrases.nuristani[lang]}</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="list-empty">
            <h3>{phrases.noArticleFound[lang]}</h3>
            <p>{phrases.noArticleFoundDetails[lang]}</p>
          </div>
        ) : (
          <div className="list-grid">
            {filtered.map((a) => (
              <Link
                className="article-card"
                href={`/${locale}/articles/${a.id}`}
                key={a.id}
                onClick={() =>
                  trackButtonClick({
                    buttonType: "suggestion-click",
                    buttonLabel: lang === "en" && a.nameEn ? a.nameEn : a.name,
                    additionalData: { articleId: a.id, author: lang === "en" ? a.authorEn : a.author, language: a.language },
                  })
                }
              >
                <h2 className="text-[1.05rem] font-semibold m-0 leading-normal">{lang === "en" && a.nameEn ? tidy(a.nameEn) : a.name}</h2>
                <div className="article-card-meta">
                  <span className="by">{lang === "en" && a.authorEn ? a.authorEn : a.author}</span>
                  <span className="lang-pill">
                    {phrases[LANG_LABEL_KEY[a.language] || "farsi"][lang]}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
