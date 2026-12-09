"use client";

import LocaleLink from "@/app/components/LocaleLink";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";

// Only facts the site already states are used here. The foundation's own
// story (history, namesake, team) should be added by the foundation.
export default function AboutPage() {
  const { state } = useAppContext();
  const { language: lang } = state;

  const resources = [
    { href: "/dictionary", label: phrases.dictionary[lang] },
    { href: "/alphabet", label: phrases.alphabet[lang] },
    { href: "/articles", label: phrases.articles[lang] },
    { href: "/books", label: phrases.books[lang] },
    { href: "/landscape_images", label: phrases.pictures[lang] },
    { href: "/historic_images", label: phrases.historicalImages2[lang] },
    { href: "/historical-figures", label: phrases.historicalFiguresTitle[lang] },
    { href: "/calendar", label: phrases.calendar[lang] },
    { href: "/technology", label: phrases.technology[lang] },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">
          <p className="kicker">{phrases.mainH1[lang] || phrases.mainH1.en}</p>
          <h1>{phrases.aboutTitle[lang]}</h1>
          <p className="lede">{phrases.statementTitle[lang]}</p>
        </div>
      </section>

      <div className="dict-results" style={{ maxWidth: 860 }}>
        <h2 className="text-[1.4rem] font-semibold mt-0 mb-4">{phrases.aboutWhatHere[lang]}</h2>
        <ul className="grid grid-cols-2 max-[640px]:grid-cols-1 gap-3 list-none p-0 m-0 mb-14">
          {resources.map((r) => (
            <li key={r.href}>
              <LocaleLink
                href={r.href}
                className="flex items-center min-h-[56px] px-5 py-3 bg-(--surface) border border-(--line) rounded-(--radius) no-underline text-(--ink) text-[1.02rem] font-semibold hover:border-(--accent) hover:text-(--accent)"
              >
                {r.label}
              </LocaleLink>
            </li>
          ))}
        </ul>

        <h2 className="text-[1.4rem] font-semibold mt-0 mb-3">{phrases.aboutGetInTouch[lang]}</h2>
        <p className="text-[1rem] leading-[1.9] text-(--ink-muted) mt-0 mb-5">{phrases.aboutGetInTouchText[lang]}</p>
        <LocaleLink href="/contact" className="cta solid">
          {phrases.contactUs[lang]}
        </LocaleLink>
      </div>
    </>
  );
}
