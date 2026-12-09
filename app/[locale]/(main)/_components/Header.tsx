"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Hamburger from "hamburger-react";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";
import { Locale } from "@/utils/locales";
import Menu from "./Menu";
import LangSwitch from "./LangSwitch";

export default function Header() {
  const { state } = useAppContext();
  const { language: lang } = state;
  const params = useParams();
  const locale = params.locale as Locale;
  const base = `/${locale}`;
  const pathname = usePathname() || "";

  const primaryLinks = [
    { href: `${base}/dictionary`, label: phrases.dictionary[lang] },
    { href: `${base}/alphabet`, label: phrases.alphabetShort?.[lang] ?? phrases.alphabet[lang] },
    { href: `${base}/articles`, label: phrases.articles[lang] },
    { href: `${base}/books`, label: phrases.books[lang] },
    { href: `${base}/landscape_images`, label: phrases.images[lang] },
    { href: `${base}/about`, label: phrases.about[lang] },
  ];

  // Everything else from the full menu, shown under "More" on wide screens.
  const moreLinks = [
    { href: `${base}/historic_images`, label: phrases.historicalImages2[lang] },
    { href: `${base}/historical-figures`, label: phrases.historicalFiguresTitle[lang] },
    { href: `${base}/calendar`, label: phrases.calendar[lang] },
    { href: `${base}/technology`, label: phrases.technology[lang] },
    { href: `${base}/contact`, label: phrases.contact[lang] },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreActive = moreLinks.some((l) => isActive(l.href));

  const [isOpen, setIsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);

  // Close "More" on navigation, outside click, or Escape.
  useEffect(() => setMoreOpen(false), [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-(--accent)">
        <div className="flex items-center justify-between gap-5 max-w-[1220px] mx-auto py-[14px] px-10 max-[860px]:px-5 max-[860px]:py-3">
          <Link href={base} className="shrink-0 block w-[52px] h-[52px] relative" aria-label="Home - Nuristani Cultural Foundation">
            <Image src="/logo_original_noLabel_invert.png" alt="Nuristani Cultural Foundation Logo" width={100} height={100} />
          </Link>
          {/* Site name: a plain label, not an <h1> — each page owns its single h1. */}
          <p className="flex-1 text-center text-white text-[1.15rem] font-semibold m-0 hidden min-[861px]:block min-[1100px]:hidden">
            {phrases.mainH1[lang] || phrases.mainH1.en}
          </p>
          <nav aria-label={phrases.homePage[lang]} className="hidden min-[1100px]:flex flex-1 justify-center">
            <ul className="flex items-center gap-1 list-none m-0 p-0">
              {primaryLinks.map((l) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`block px-3 py-2.5 rounded-md text-[0.98rem] font-semibold no-underline text-white/90 hover:text-white hover:bg-white/12 ${active ? "bg-white/16 text-white" : ""}`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
              <li className="relative" ref={moreRef}>
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-controls="header-more-menu"
                  onClick={() => setMoreOpen((o) => !o)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-md text-[0.98rem] font-semibold text-white/90 hover:text-white hover:bg-white/12 ${moreActive || moreOpen ? "bg-white/16 text-white" : ""}`}
                >
                  {phrases.more[lang]}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" className={`transition-transform duration-150 ${moreOpen ? "rotate-180" : ""}`}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {moreOpen && (
                  <ul
                    id="header-more-menu"
                    className="absolute top-full end-0 mt-2 min-w-[230px] list-none m-0 p-2 rounded-(--radius) bg-(--surface) border border-(--line) shadow-[0_20px_40px_-20px_rgba(20,30,20,0.45)]"
                  >
                    {moreLinks.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          aria-current={isActive(l.href) ? "page" : undefined}
                          className={`block px-3 py-2.5 rounded-md text-[0.98rem] no-underline text-(--ink) hover:bg-(--accent-soft) hover:text-(--accent) ${isActive(l.href) ? "font-semibold text-(--accent)" : ""}`}
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            </ul>
          </nav>
          <div className="shrink-0 flex items-center gap-3">
            <LangSwitch variant="header" />
          {/* Hamburger only below 1100px — on wide screens the nav bar above is the menu. */}
          <div className="relative z-[60] shrink-0 flex items-center min-[1100px]:hidden" aria-controls="new-main-navigation">
            <Hamburger toggled={isOpen} toggle={setIsOpen} color={isOpen ? "#1a221d" : "#fff"} label={isOpen ? "Close navigation menu" : "Open navigation menu"} size={22} />
          </div>
          </div>
        </div>
      </header>

      <div
        id="new-main-navigation"
        className={`fixed inset-0 z-50 bg-(--ground) overflow-y-auto transition-[opacity,visibility] duration-300 ease-in-out ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <Menu onClose={() => setIsOpen(false)} />
      </div>
    </>
  );
}
