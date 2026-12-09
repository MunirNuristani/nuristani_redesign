import { DICT_SLUGS, allWords } from "@/utils/dictionaryWords";
import { defaultLocale, localeUrl } from "@/utils/locales";

// One URL per dictionary word, default-locale version only (the pages carry hreflang
// links to their other-language versions). Cached for a day; the data is a static JSON file.
export const revalidate = 86400;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const urls: string[] = [];
  for (const dict of DICT_SLUGS) {
    for (const word of allWords(dict)) {
      urls.push(`<url><loc>${esc(localeUrl(defaultLocale, `dictionary/${dict}/${encodeURIComponent(word)}`))}</loc></url>`);
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
