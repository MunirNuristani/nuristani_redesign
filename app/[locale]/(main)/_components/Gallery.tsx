"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";

export interface GalleryItem {
  id: string;
  src: string;
  /** Shown under the thumbnail and in the lightbox, and used as alt text. */
  caption?: string;
  /** Fallback alt text when there is no caption. */
  alt: string;
}

const PAGE_SIZE = 24;

const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  portrait = false,
}: {
  items: GalleryItem[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  portrait?: boolean;
}) {
  const { state } = useAppContext();
  const lang = state.language;
  const isRTL = lang !== "en";
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const many = items.length > 1;

  const go = useCallback(
    (delta: number) => onIndexChange((index + delta + items.length) % items.length),
    [index, items.length, onIndexChange]
  );

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Arrow keys follow reading direction: "next" is left in RTL.
      if (e.key === "ArrowRight") go(isRTL ? -1 : 1);
      if (e.key === "ArrowLeft") go(isRTL ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, isRTL]);

  if (!item) return null;

  return (
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || item.alt}
      onClick={onClose}
    >
      <button ref={closeRef} type="button" className="close-btn" aria-label={phrases.close[lang]} onClick={onClose}>
        ✕
      </button>
      {many && (
        <>
          <button
            type="button"
            className="nav-btn prev"
            aria-label={phrases.carouselPrev[lang]}
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
          >
            <span aria-hidden="true">{isRTL ? "→" : "←"}</span>
          </button>
          <button
            type="button"
            className="nav-btn next"
            aria-label={phrases.carouselNext[lang]}
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
          >
            <span aria-hidden="true">{isRTL ? "←" : "→"}</span>
          </button>
        </>
      )}
      <Image
        key={item.id}
        src={item.src}
        alt={item.caption || item.alt}
        width={portrait ? 900 : 1600}
        height={portrait ? 1200 : 1200}
        sizes="(max-width: 860px) 100vw, 1200px"
        style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "78vh", minHeight: portrait ? "50vh" : undefined, objectFit: "contain" }}
        onClick={(e) => e.stopPropagation()}
      />
      {item.caption && (
        <p className="caption" onClick={(e) => e.stopPropagation()}>
          {item.caption}
        </p>
      )}
      {many && (
        <p className="counter" aria-live="polite">
          {fill(phrases.photoOf[lang], { n: index + 1, total: items.length })}
        </p>
      )}
    </div>
  );
}

export default function Gallery({
  items,
  loading = false,
  portrait = false,
}: {
  items: GalleryItem[];
  loading?: boolean;
  portrait?: boolean;
}) {
  const { state } = useAppContext();
  const lang = state.language;
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (loading) return <p className="gallery-loading" role="status">{phrases.searching[lang]}</p>;
  if (items.length === 0) return <p className="list-empty">{phrases.notFound[lang]}</p>;

  return (
    <>
      <ul className={`gallery-grid list-none p-0 m-0 ${portrait ? "figures-grid" : ""}`}>
        {items.slice(0, visible).map((item, i) => (
          <li key={item.id} className="break-inside-avoid">
            <button
              type="button"
              className="gallery-item"
              onClick={() => setOpenIndex(i)}
              aria-label={item.caption || item.alt}
            >
              <span className="gallery-media block">
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="(max-width: 860px) 50vw, 280px"
                  style={{ objectFit: "cover" }}
                />
              </span>
              {item.caption && <span className="caption block">{item.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      {visible < items.length && (
        <div className="flex justify-center mt-8">
          <button type="button" className="cta ghost" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            {phrases.loadMore[lang]} ({items.length - visible})
          </button>
        </div>
      )}
      {openIndex !== null && (
        <Lightbox
          items={items}
          index={openIndex}
          onIndexChange={(i) => {
            setOpenIndex(i);
            if (i >= visible) setVisible(Math.ceil((i + 1) / PAGE_SIZE) * PAGE_SIZE);
          }}
          onClose={() => setOpenIndex(null)}
          portrait={portrait}
        />
      )}
    </>
  );
}
