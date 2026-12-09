"use client";

import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";

export default function SkipLink() {
  const { state } = useAppContext();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:bg-white focus:text-(--ink) focus:px-4 focus:py-3 focus:rounded-md focus:shadow-lg"
    >
      {phrases.skipToContent[state.language]}
    </a>
  );
}
