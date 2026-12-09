"use client";

import { useEffect, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";
import Gallery, { GalleryItem } from "../_components/Gallery";

// The storage listing has no captions yet. When the API starts returning a
// `caption` (per locale or plain string), it is shown and used as alt text.
type ApiImage = { name?: string; path?: string; url: string; caption?: string | Record<string, string> };

export default function NewHistoricImagesPage() {
  const { state } = useAppContext();
  const { language: lang } = state;
  const [images, setImages] = useState<ApiImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/getHistoricalImages")
      .then((r) => r.json())
      .then((data) => setImages(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const title = phrases.historicalImageTitle[lang];
  const items: GalleryItem[] = images.map((img, i) => {
    const caption =
      typeof img.caption === "string" ? img.caption : img.caption ? img.caption[lang] || img.caption.en : undefined;
    return { id: img.path || img.url, src: img.url, caption, alt: `${title} — ${i + 1}` };
  });

  return (
    <>
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">
          <h1>{title}</h1>
        </div>
      </section>

      <div className="dict-results" style={{ maxWidth: 1120 }}>
        <Gallery items={items} loading={loading} />
      </div>
    </>
  );
}
