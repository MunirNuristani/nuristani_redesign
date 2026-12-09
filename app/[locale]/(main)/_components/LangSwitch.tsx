"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { isLocale, Locale, locales } from "@/utils/locales";

const LABELS: Record<Locale, string> = {
  en: "English",
  prs: "دری",
  ps: "پښتو",
  nr: "نورستانی",
};

const ARIA: Record<Locale, string> = {
  en: "Language",
  prs: "زبان",
  ps: "ژبه",
  nr: "ژبه",
};

// "menu": full-width select inside the navigation drawer.
// "header": compact select on the green header bar.
export default function LangSwitch({ variant = "menu" }: { variant?: "menu" | "header" }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const current = params.locale as Locale;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    if (!isLocale(next)) return;
    // Remember the choice; proxy.ts reads this cookie for unprefixed URLs.
    document.cookie = `nuristani-language=${next}; path=/; max-age=31536000; samesite=lax`;
    const segments = pathname.split("/");
    if (isLocale(segments[1])) {
      segments[1] = next;
    }
    router.push(segments.join("/") || "/");
  };

  const className =
    variant === "header"
      ? "h-11 text-[0.95rem] font-semibold text-white bg-white/12 border border-white/30 rounded-md ps-3 pe-2 cursor-pointer hover:bg-white/20 [&>option]:text-(--ink)"
      : "text-base font-semibold text-(--accent) bg-(--accent-soft) border-0 rounded-md px-3 py-2 cursor-pointer w-full";

  return (
    <select className={className} value={current} onChange={handleChange} aria-label={ARIA[current] || ARIA.en}>
      {locales.map((loc) => (
        <option key={loc} value={loc} lang={loc === "en" ? "en" : loc === "prs" ? "fa-AF" : loc}>
          {LABELS[loc]}
        </option>
      ))}
    </select>
  );
}
