import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { phrases } from "@/utils/i18n";
import { Locale, isLocale, localeUrl, buildLanguageAlternates } from "@/utils/locales";
import { DictSlug, isDictSlug, getEntries, neighbours, normalizeWord } from "@/utils/dictionaryWords";

interface Props {
  params: Promise<{ locale: string; dict: string; word: string }>;
}

// Word pages are rendered on first request and then cached for a day, so the 26,000
// entries never need to be built up front.
export const revalidate = 86400;
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

const wordPath = (dict: DictSlug, word: string) => `dictionary/${dict}/${encodeURIComponent(normalizeWord(word))}`;

const TITLE_SUFFIX: Record<Locale, Record<DictSlug, string>> = {
  en: { dari: "Dari to Nuristani dictionary", nuristani: "Nuristani to Pashto/Dari dictionary" },
  prs: { dari: "معنی به نورستانی", nuristani: "معنی به دری و پشتو" },
  ps: { dari: "په نورستاني معنا", nuristani: "په پښتو او دري معنا" },
  nr: { dari: "په نورستاني معنا", nuristani: "په پښتو او دري معنا" },
};

function excerpt(text: string, max = 155) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 60)).trim() + "…";
}

function describe(entries: NonNullable<ReturnType<typeof getEntries>>) {
  const first = entries[0];
  return excerpt(first.meaning || first.dari || first.pashto || "");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, dict, word: rawWord } = await params;
  if (!isLocale(rawLocale) || !isDictSlug(dict)) return {};
  const locale = rawLocale;
  const word = normalizeWord(safeDecode(rawWord));
  const entries = getEntries(dict, word);
  if (!entries) return { robots: { index: false } };

  const path = wordPath(dict, word);
  const title = `${word} — ${TITLE_SUFFIX[locale][dict]}`;
  const description = describe(entries) || title;
  return {
    title,
    description,
    openGraph: { title, description, url: localeUrl(locale, path), type: "website", images: [{ url: "/og-default.png", width: 1200, height: 630, alt: title }] },
    alternates: { canonical: localeUrl(locale, path), languages: buildLanguageAlternates(path) },
  };
}

export default async function WordPage({ params }: Props) {
  const { locale: rawLocale, dict, word: rawWord } = await params;
  if (!isLocale(rawLocale) || !isDictSlug(dict)) notFound();
  const locale = rawLocale as Locale;
  const word = normalizeWord(safeDecode(rawWord));
  const entries = getEntries(dict, word);
  if (!entries) notFound();

  const base = `/${locale}`;
  const related = neighbours(dict, word);
  const dirLabel = dict === "dari" ? phrases.dariToNuristani?.[locale] : phrases.nuristaniToPashtoDari?.[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: word,
    description: describe(entries),
    inLanguage: dict === "dari" ? "fa-AF" : "wbk",
    url: localeUrl(locale, wordPath(dict, word)),
    inDefinedTermSet: { "@type": "DefinedTermSet", name: TITLE_SUFFIX.en[dict], url: localeUrl(locale, "dictionary") },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">
          <p className="kicker">{String(dirLabel ?? phrases.dictionary[locale])}</p>
          <h1 dir="rtl" lang={dict === "dari" ? "fa-AF" : "wbk"}>{word}</h1>
        </div>
      </section>

      <div className="dict-results">
        {entries.map((e, i) => (
          <div className="word-card-full" key={i}>
            <div className="flex items-baseline justify-between gap-[12px] mb-[6px]">
              <span className="text-[1.5rem] font-semibold" dir="rtl">{normalizeWord(e.word)}</span>
              {e.pronunciation && <span dir="ltr" className="mono text-[1.1rem] text-(--accent)">[{e.pronunciation}]</span>}
            </div>
            {e.abbr && (
              <span className="inline-block text-[0.85rem] bg-(--accent-soft) text-(--accent) px-[9px] py-[2px] rounded-full mb-[10px]">{e.abbr}</span>
            )}
            {e.meaning && <p className="wc-meaning" dir="rtl">{e.meaning}</p>}
            {e.pashto && (
              <>
                <p className="wc-gloss-label">{phrases.pashtoTranslation[locale]}</p>
                <p className="wc-meaning" dir="rtl">{e.pashto}</p>
              </>
            )}
            {e.dari && (
              <>
                <p className="wc-gloss-label">{phrases.dariTranslation[locale]}</p>
                <p className="wc-meaning" dir="rtl">{e.dari}</p>
              </>
            )}
          </div>
        ))}

        {related.length > 0 && (
          <>
            <div className="result-section-label">{phrases.similarMatches[locale]}</div>
            <ul className="flex flex-wrap gap-[10px] list-none m-0 p-0">
              {related.map((w) => (
                <li key={w}>
                  <Link
                    href={`${base}/${wordPath(dict, w)}`}
                    dir="rtl"
                    className="inline-block bg-(--surface) border border-(--line) rounded-full px-[18px] py-[9px] text-[1rem] text-(--ink) no-underline hover:border-(--accent) hover:text-(--accent)"
                  >
                    {w}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-10 text-center">
          <Link href={`${base}/dictionary`} className="text-(--accent) underline underline-offset-4">
            {phrases.searchDictionary[locale]}
          </Link>
        </p>
      </div>
    </>
  );
}
