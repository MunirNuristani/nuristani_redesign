"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import jalaali from "jalaali-js";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";
import { Locale } from "@/utils/locales";

export interface Article {
  id: string;
  name: string;
  nameEn: string;
  author: string;
  authorEn: string;
  language: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string | null;
  linkUrl?: string | null;
}

export interface FigurePreview {
  id: string;
  imageUrl: string;
  caption: Partial<Record<"en" | "prs" | "ps" | "nr", string>>;
}

const LANG_LABEL_KEY: Record<string, "english" | "farsi" | "pashto" | "nuristani"> = {
  en: "english",
  prs: "farsi",
  ps: "pashto",
  nr: "nuristani",
};

interface Stats {
  dariNuristani: number;
  nuristaniPashtoDari: number;
  articles: number;
}

// Curated from utils/i18n.ts — real Kalasha-Ala vocabulary already shipped
// in the product's own translation data, used for the hero/grid demo since
// there's no "random word" endpoint to hit for a browsing widget.
const FEATURED_WORDS = [
  { w: "الا", t: "a · lā", en: "language", prs: "زبان، لسان" },
  { w: "باښ", t: "bāṣ̌", en: "letter", prs: "حرف" },
  { w: "ڇا", t: "ča", en: "phoneme", prs: "صدا، اوا" },
  { w: "وېل", t: "wēl", en: "year", prs: "سال" },
  { w: "تڙۉݩ", t: "tərṹ", en: "search", prs: "جستجو" },
  { w: "بوی", t: "boy", en: "confirm", prs: "تایید" },
  { w: "اݩت", t: "ãt", en: "message", prs: "پیام" },
  { w: "ښچۉݩ", t: "ṣ̌čṹ", en: "send", prs: "ارسال" },
];

const PRS_MONTHS = ["حمل", "ثور", "جوزا", "سرطان", "اسد", "سنبله", "میزان", "عقرب", "قوس", "جدی", "دلو", "حوت"];
const NR_MONTHS = ["وېشنله ماس", "بي دوت ماس", "یاݩـگر ماس", "لاو کڙ پرېلي ماس", "لاوپوک ماس", "لاو لېتر ماس", "اتاو ماس", "پوټ شاݩ ماس", "سرپوچ ماس", "اۉرڼا ماس", "دې سؤچ ماس", "اؤشتؤم دؤم ماس"];
const PRS_DAYS = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

export default function HomeClient({
  articles,
  books,
  figures,
  stats,
}: {
  articles: Article[];
  books: Book[];
  figures: FigurePreview[];
  stats: Stats;
}) {
  const { state } = useAppContext();
  const { language: lang } = state;
  const params = useParams();
  const locale = params.locale as Locale;
  const base = `/${locale}`;
  const isRTL = lang !== "en";
  // Arrows that point "forward" / "back" in reading direction.
  const fwd = isRTL ? "←" : "→";
  const back = isRTL ? "→" : "←";
  const fmt = (n: number) => n.toLocaleString(lang === "en" ? "en-US" : "fa-AF");

  /* hero specimen carousel */
  const [heroIdx, setHeroIdx] = useState(0);
  const heroWords = FEATURED_WORDS.slice(0, 4);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotionRef.current) return;
    const id = setInterval(() => setHeroIdx((i) => (i + 1) % heroWords.length), 4200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* word grid open/close */
  const [openWord, setOpenWord] = useState<string | null>(null);

  /* article carousel scroll */
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTrack = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * (isRTL ? -300 : 300), behavior: "smooth" });
  };

  /* live calendar */
  const [calendar, setCalendar] = useState<{ day: number; month: string; weekday: string; greg: string; nr: string } | null>(null);
  useEffect(() => {
    const now = new Date();
    const j = jalaali.toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
    setCalendar({
      day: j.jd,
      month: `${PRS_MONTHS[j.jm - 1]} ${j.jy}`,
      weekday: PRS_DAYS[now.getDay()],
      greg: now.toLocaleDateString("en-CA"),
      nr: NR_MONTHS[j.jm - 1],
    });
  }, []);

 


  /* scroll reveal */
  useEffect(() => {
    const els = document.querySelectorAll(".new-theme .reveal");
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const hw = heroWords[heroIdx];

  return (
    <>
      <section className="relative overflow-hidden min-h-165 max-[640px]:min-h-135 flex items-center py-15 max-[640px]:py-10">
        <Image
          src="/bg.jpg"
          alt="Nuristani cultural landscape"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="z-0"
          style={{
            objectFit: "cover",
            objectPosition: "center",
            filter: "saturate(0.92) contrast(1.02) brightness(0.99)",
          }}
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWEREiMxUf/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
        />
        {/* directional scrim — just enough contrast behind the text, most of the photo left clear */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-1 bg-linear-to-r rtl:bg-linear-to-l from-[rgba(10,15,11,0.72)] via-[rgba(10,15,11,0.3)] via-45% to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-1 [background:radial-gradient(ellipse_at_center,transparent_55%,rgba(10,15,11,0.28)_100%)]"
        />

        <div className="wrap relative z-2">
          <div className="max-w-145 motion-safe:animate-[heroFadeUp_0.7s_ease-out]">
            <div className="w-14 h-14 rounded-full border border-white/60 bg-(--ink)/40 backdrop-blur-sm shadow-[0_4px_16px_rgba(0,0,0,0.35)] flex items-center justify-center mb-8">
              <Image
                src="/logo_original_noLabel_invert.png"
                alt=""
                width={28}
                height={28}
                priority
                className="transition-opacity duration-300 hover:opacity-90"
              />
            </div>

            <h1
              className={`${lang === "en" ? "font-serif-display" : ""} font-medium text-white leading-[1.2] text-balance text-[clamp(1.9rem,1.3rem+2.6vw,3.1rem)] mb-6`}
            >
              {phrases.mainH1[lang]}
            </h1>
            <div className="w-11 h-px bg-white/35 mb-6" aria-hidden="true" />
            <p className="text-white/75 text-[1.02rem] leading-[1.9] max-w-[46ch] mb-10">
              {phrases.statementTitle[lang]}
            </p>
            <Link
              className="group inline-flex items-center gap-2.5 bg-white text-(--accent) font-semibold rounded-[9px] px-7 py-3.5 text-[0.95rem] no-underline shadow-[0_10px_26px_-12px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:bg-white/90"
              href={`${base}/about`}
            >
              {phrases.learnMore[lang]}
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                {fwd}
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="overflow-hidden pt-7.5">
        <div className="hero-bg" />
        <div className="wrap relative grid grid-cols-[1.15fr_0.85fr] max-[860px]:grid-cols-1 gap-13.5 items-center pt-16 max-[860px]:pt-8.5 px-0 pb-22.5">
          <div className="relative">
            <h2 className="text-[clamp(2.1rem,1.6rem+2.6vw,3.2rem)] font-semibold leading-tight mb-5">
              {phrases.livingDictionaryOf[lang]} <span className="text-(--accent)">{phrases.kalashaAla[lang]}</span>
            </h2>
            <dl className="flex flex-wrap gap-x-8 gap-y-3 mb-7.5 m-0">
              <div>
                <dt className="sr-only">{phrases.statDariNuristaniWords[lang]}</dt>
                <dd className="m-0 text-[1.6rem] font-semibold text-(--accent)">{fmt(stats.dariNuristani)}</dd>
                <dd className="m-0 text-[0.95rem] text-(--ink-muted)" aria-hidden="true">{phrases.statDariNuristaniWords[lang]}</dd>
              </div>
              <div>
                <dt className="sr-only">{phrases.statNuristaniPashtoDariWords[lang]}</dt>
                <dd className="m-0 text-[1.6rem] font-semibold text-(--accent)">{fmt(stats.nuristaniPashtoDari)}</dd>
                <dd className="m-0 text-[0.95rem] text-(--ink-muted)" aria-hidden="true">{phrases.statNuristaniPashtoDariWords[lang]}</dd>
              </div>
            </dl>
            <div className="flex">
              <Link className="cta solid" href={`${base}/dictionary`}>
                {phrases.searchDictionary[lang]} <span aria-hidden="true">{fwd}</span>
              </Link>
            </div>
          </div>

          <div className="relative bg-(--surface) border border-(--line) rounded-(--radius) pt-6 px-6 pb-5 shadow-[0_18px_40px_-24px_rgba(20,30,20,0.28)]">
            <div className="min-h-42">
              <div className="font-semibold text-[2.9rem] text-center my-1 transition-opacity duration-250 ease-in-out">{hw.w}</div>
              <div dir="ltr" className="mono text-[1.05rem] text-(--accent) text-center mb-4">[{hw.t}]</div>
              <div className="flex justify-between border-t border-dashed border-(--line) pt-2.75 text-[1rem]">
                <span dir="ltr" className="text-(--ink) font-semibold">{hw.en}</span>
                <span dir="rtl" className="text-(--ink) font-semibold">{hw.prs}</span>
              </div>
            </div>
            <div className="flex justify-center mt-1">
              {heroWords.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-current={i === heroIdx ? "true" : undefined}
                  className="w-11 h-11 flex items-center justify-center border-0 bg-transparent p-0 cursor-pointer"
                  aria-label={`${phrases.wordLabel[lang]} ${i + 1}`}
                  onClick={() => setHeroIdx(i)}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-1.75 transition-[background-color,width] duration-200 ${
                      i === heroIdx ? "w-4.5 rounded-sm bg-(--accent)" : "w-1.75 rounded-full bg-(--line)"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>


      <section className="py-21 bg(--surface)">
        <div className="wrap">
          <div className="section-head reveal">
            <div>

              <h2>{phrases.beyondArchive[lang]}</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 max-[860px]:grid-cols-1 gap-4.5 reveal">
            <Link
              className="block bg-(--surface) border border-(--line) rounded-(--radius) p-7.5 no-underline text-inherit transition-[border-color,transform] duration-150 ease-in-out hover:border-(--accent) hover:-translate-y-0.5"
              href={`${base}/technology`}
            >
              <h3 className="m-0 mb-1.5 text-[1.1rem]">{phrases.keyboards[lang]}</h3>
              <p className="text-(--ink-muted) text-[0.95rem] m-0 mb-5">{phrases.downloadKeyboardText[lang]}</p>
              <div className="flex gap-2.5 flex-wrap">
                <span className="flex items-center gap-2 text-[0.9rem] px-3.5 py-2 rounded-full border border-(--line) bg-(--ground)">
                  <span className="w-1.5 h-1.5 rounded-full bg-(--accent)" />
                  {phrases.windows[lang]}
                </span>
                <span className="flex items-center gap-2 text-[0.9rem] px-3.5 py-2 rounded-full border border-(--line) bg-(--ground)">
                  <span className="w-1.5 h-1.5 rounded-full bg-(--accent)" />
                  {phrases.android[lang]}
                </span>
                <span className="flex items-center gap-2 text-[0.9rem] px-3.5 py-2 rounded-full border border-(--line) bg-(--ground) text-(--ink-muted)">
                  <span className="w-1.5 h-1.5 rounded-full bg-(--ink-muted)" />
                  {phrases.macos[lang]}
                </span>
                <span className="flex items-center gap-2 text-[0.9rem] px-3.5 py-2 rounded-full border border-(--line) bg-(--ground) text-(--ink-muted)">
                  <span className="w-1.5 h-1.5 rounded-full bg-(--ink-muted)" />
                  {phrases.ios[lang]}
                </span>
              </div>
            </Link>
            <Link
              className="flex items-center gap-5.5 bg-(--surface) border border-(--line) rounded-(--radius) p-7.5 no-underline text-inherit transition-[border-color,transform] duration-150 ease-in-out hover:border-(--accent) hover:-translate-y-0.5"
              href={`${base}/calendar`}
            >
              <div className="bg-(--ground) border border-(--line) rounded-[10px] px-5.5 py-4.5 text-center min-w-30">
                <div className="mono text-[2.75rem] font-medium text-(--accent) leading-none">{calendar?.day ?? "--"}</div>
                <div className="text-[0.95rem] mt-1.5">{calendar?.month ?? "--"}</div>
              </div>
              <div>
                <p className="text-[0.9rem] text-(--ink-muted) m-0 mb-1.5">{phrases.todayInCalendar[lang]}</p>
                <p className="font-semibold m-0 mb-1">{calendar?.weekday ?? "—"}</p>
                <p dir="ltr" className="text-[0.95rem] text-(--ink-muted) m-0 text-start">{calendar?.greg ?? "—"}</p>
                <p className="text-[0.9rem] text-(--accent) mt-1.5 mb-0">
                  {calendar ? `${calendar.nr} ${phrases.nuristaniMonthNameSuffix[lang]}` : "—"}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>
      

      <section className="py-21">
        <div className="wrap">
          <div className="section-head reveal">
            <div>
              <h2>{phrases.fewWordsFromKalashaAla[lang]}</h2>
            </div>
            <p className="desc">{phrases.wordGridDesc[lang]}</p>
          </div>
          <div className="grid grid-cols-4 max-[860px]:grid-cols-2 gap-3.5 reveal">
            {FEATURED_WORDS.map((item) => (
              <button
                type="button"
                key={item.w}
                aria-expanded={openWord === item.w}
                className={`relative w-full bg-(--surface) border rounded-(--radius) px-4 py-5 text-center cursor-pointer transition-[transform,box-shadow,border-color] duration-180 ease-in-out hover:-translate-y-0.75 hover:border-(--accent) hover:shadow-[0_16px_30px_-20px_rgba(20,30,20,0.35)] ${
                  openWord === item.w
                    ? "-translate-y-0.75 border-(--accent) shadow-[0_16px_30px_-20px_rgba(20,30,20,0.35)]"
                    : "border-(--line)"
                }`}
                onClick={() => setOpenWord(openWord === item.w ? null : item.w)}
              >
                <div className="text-[1.5rem] font-semibold mb-1.5">{item.w}</div>
                <div className="text-[0.95rem] text-(--ink-muted)">{lang === "en" ? item.en : item.prs}</div>
                <div
                  dir="ltr"
                  className={`mono overflow-hidden transition-[max-height,margin-top] duration-220 ease-in-out text-base text-(--accent) ${
                    openWord === item.w ? "max-h-7.5 mt-2" : "max-h-0"
                  }`}
                >
                  [{item.t}]
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-(--surface) border-t border-b border-(--line) py-21">
        <div className="wrap">
          <div className="section-head reveal">
            <div>
      
              <h2>{phrases.recentWritings[lang]}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`${base}/articles`} className="me-2 text-[0.95rem] font-semibold text-(--accent) no-underline hover:underline">
                {phrases.seeAllArticles[lang]}
              </Link>
              <button
                className="w-11 h-11 rounded-full border border-(--line) bg-(--ground) flex items-center justify-center transition-colors duration-150 hover:border-(--accent) hover:text-(--accent)"
                aria-label={phrases.carouselPrev[lang]}
                onClick={() => scrollTrack(-1)}
              >
                <span aria-hidden="true">{back}</span>
              </button>
              <button
                className="w-11 h-11 rounded-full border border-(--line) bg-(--ground) flex items-center justify-center transition-colors duration-150 hover:border-(--accent) hover:text-(--accent)"
                aria-label={phrases.carouselNext[lang]}
                onClick={() => scrollTrack(1)}
              >
                <span aria-hidden="true">{fwd}</span>
              </button>
            </div>
          </div>
          <div className="flex gap-4 overflow-x-auto [scroll-snap-type:x_proximity] pb-1.5 [scrollbar-width:thin] reveal" ref={trackRef}>
            {articles.map((a) => (
              <Link className="article-card snap-start flex-none basis-70" href={`${base}/articles/${a.id}`} key={a.id}>
                <h3 className="text-[1.05rem] font-semibold m-0 leading-normal">{lang === "en" && a.nameEn ? a.nameEn : a.name}</h3>
                <div className="article-card-meta">
                  <span className="by">{lang === "en" && a.authorEn ? a.authorEn : a.author}</span>
                  <span className="lang-pill">{phrases[LANG_LABEL_KEY[a.language] || "farsi"][lang]}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-21">
        <div className="wrap">
          <div className="section-head reveal">
            <div>
              <p className="eyebrow">{phrases.digitalLibrary[lang]}</p>
              <h2>{phrases.booksShelfHeading[lang]}</h2>
            </div>
            <div>
              <p className="desc">{phrases.booksShelfDesc[lang]}</p>
              <Link href={`${base}/books`} className="inline-block mt-2 text-[0.95rem] font-semibold text-(--accent) no-underline hover:underline">
                {phrases.seeAllBooks[lang]}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-4 max-[860px]:grid-cols-2 gap-3.5 reveal">
            {books.map((b, i) => {
              const rem = i % 3;
              const gradient =
                rem === 1
                  ? "bg-[linear-gradient(155deg,color-mix(in_srgb,var(--accent-2)_62%,var(--ink)_38%)_0%,color-mix(in_srgb,var(--accent-2)_40%,black_60%)_100%)]"
                  : rem === 2
                    ? "bg-[linear-gradient(155deg,color-mix(in_srgb,var(--ink)_82%,var(--accent)_18%)_0%,var(--ink)_100%)]"
                    : "bg-[linear-gradient(155deg,var(--accent)_0%,color-mix(in_srgb,var(--accent)_74%,black)_100%)]";
              const title = b.title.trim();
              const cardClass =
                "group flex flex-col gap-2.5 no-underline text-inherit transition-transform duration-180 ease-in-out hover:-translate-y-1";
              const inner = (
                <>
                  {b.coverUrl ? (
                    <div className="relative aspect-[3/4] rounded-md overflow-hidden border border-(--line) bg-(--surface-2) shadow-[0_14px_26px_-18px_rgba(20,30,20,0.4)]">
                      <Image src={b.coverUrl} alt="" fill sizes="(max-width: 860px) 50vw, 260px" style={{ objectFit: "cover" }} />
                    </div>
                  ) : (
                    <div className={`${gradient} aspect-[3/4] rounded-md p-4 flex items-end text-white text-[1.05rem] font-semibold leading-normal shadow-[0_14px_26px_-18px_rgba(20,30,20,0.4)]`}>
                      {title}
                    </div>
                  )}
                  <span dir="rtl" className="text-[1rem] font-semibold leading-normal text-(--ink) group-hover:text-(--accent)">{title}</span>
                  <span dir="rtl" className="text-[0.9rem] text-(--ink-muted)">{b.author}</span>
                </>
              );
              return b.linkUrl ? (
                <a
                  className={cardClass}
                  href={b.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={phrases.opensPdf[lang]}
                  key={b.id}
                >
                  {inner}
                </a>
              ) : (
                <Link className={cardClass} href={`${base}/books`} key={b.id}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {figures.length > 0 && (
        <section className="bg-(--surface-2) py-21">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <p className="eyebrow">{phrases.historicalFiguresTitle[lang]}</p>
                <h2>{phrases.browseByEra[lang]}</h2>
                <p className="desc">{phrases.erasSectionDesc[lang]}</p>
              </div>
              <Link href={`${base}/historical-figures`} className="cta solid">
                {phrases.seeAllFigures[lang]} <span aria-hidden="true">{fwd}</span>
              </Link>
            </div>
            <ul className="grid grid-cols-4 max-[860px]:grid-cols-2 gap-3.5 list-none p-0 m-0 reveal">
              {figures.slice(0, 8).map((f) => {
                const name = f.caption[lang] || f.caption.en || f.caption.prs || "";
                return (
                  <li key={f.id}>
                    <Link href={`${base}/historical-figures`} className="block no-underline text-inherit group">
                      <div className="relative aspect-[3/4] rounded-(--radius) overflow-hidden border border-(--line) bg-(--surface)">
                        <Image src={f.imageUrl} alt="" fill sizes="(max-width: 860px) 50vw, 260px" style={{ objectFit: "cover" }} />
                      </div>
                      <p className="mt-2 mb-0 text-[0.95rem] leading-snug text-(--ink) group-hover:text-(--accent)">{name}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

   

      <section className="bg-[#16201a] text-[#eef1ea] py-24 text-center">
        <div className="wrap">

          <p className="text-[#b7c6bd] max-w-[52ch] mx-auto mb-7.5 leading-[1.8]">{phrases.contactMsgSalutation[lang]}</p>
          <h2 className="pb-2 text-[clamp(1.6rem,1.3rem+1.4vw,2.3rem)] mb-4">{phrases.closingHeading[lang]}</h2>
          <div className="cta-row justify-center!">

            <Link className="cta solid" href={`${base}/contact`}>
              {phrases.contactUs[lang]} <span aria-hidden="true">{fwd}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}


