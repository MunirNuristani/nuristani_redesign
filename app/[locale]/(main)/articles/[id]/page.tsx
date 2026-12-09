import { cache } from "react";
import { Metadata } from "next";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/utils/firebase-config";
import ArticleDetailClient, { ArticleData } from "./ArticleDetailClient";
import { Locale, localeUrl, buildLanguageAlternates } from "@/utils/locales";
import { isArticleBlocks, firstBlockImageUrl, blocksToHtml } from "@/utils/articleBlocks";

interface Props {
  params: Promise<{ id: string; locale: string }>;
}

// Firestore web SDK keeps a persistent stream that doesn't survive the one-shot `next build` step.
export const dynamic = "force-dynamic";

const getArticle = cache(async (id: string): Promise<ArticleData | null> => {
  try {
    const snap = await getDoc(doc(db, "articles", id));
    if (!snap.exists()) return null;
    const data = snap.data();
    const pictures = (data.pictures as string[] | undefined) || [];
    return {
      name: data.name || "",
      nameEn: data.nameEn || "",
      author: data.author || "",
      authorEn: data.authorEn || "",
      language: data.language || "prs",
      body: data.body || "",
      pictures: pictures.map((url, i) => ({ id: String(i), url })),
    };
  } catch {
    return null;
  }
});

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function bodyText(article: ArticleData): string {
  const html = isArticleBlocks(article.body) ? blocksToHtml(article.body) : String(article.body || "");
  return stripHtml(html);
}

function excerpt(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 80)).trim() + "…";
}

// English readers get the English title when there is one; everyone else gets the original.
function titleFor(article: ArticleData, locale: Locale) {
  return (locale === "en" && article.nameEn ? article.nameEn : article.name || article.nameEn || "Nuristani Article").trim();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const path = `articles/${id}`;
  const article = await getArticle(id);

  if (!article) {
    return {
      title: "Nuristani Article",
      description: "Read articles about Nuristani culture, history, and heritage on the Nuristani Cultural Foundation.",
    };
  }

  const title = titleFor(article, locale);
  const authorName = (locale === "en" && article.authorEn ? article.authorEn : article.author || article.authorEn || "").trim();
  const text = excerpt(bodyText(article));
  const description =
    text ||
    (authorName
      ? `${title} — ${authorName}. Nuristani Cultural Foundation.`
      : `${title} — Nuristani Cultural Foundation.`);
  const imageUrl = article.pictures[0]?.url || (isArticleBlocks(article.body) ? firstBlockImageUrl(article.body) : undefined);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: localeUrl(locale, path),
      type: "article",
      ...(authorName && { authors: [authorName] }),
      ...(imageUrl && { images: [{ url: imageUrl, alt: title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl && { images: [imageUrl] }),
    },
    alternates: {
      canonical: localeUrl(locale, path),
      languages: buildLanguageAlternates(path),
    },
  };
}

const ARTICLE_LANG: Record<string, string> = { en: "en", prs: "fa-AF", ps: "ps", nr: "wbk" };

export default async function NewArticleDetailPage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const article = await getArticle(id);

  const jsonLd = article && {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: titleFor(article, locale),
        inLanguage: ARTICLE_LANG[article.language] || "fa-AF",
        ...((article.author || article.authorEn) && {
          author: { "@type": "Person", name: (locale === "en" && article.authorEn ? article.authorEn : article.author || article.authorEn).trim() },
        }),
        ...((article.pictures[0]?.url || (isArticleBlocks(article.body) && firstBlockImageUrl(article.body))) && {
          image: article.pictures[0]?.url || (isArticleBlocks(article.body) ? firstBlockImageUrl(article.body) : undefined),
        }),
        mainEntityOfPage: localeUrl(locale, `articles/${id}`),
        publisher: { "@type": "Organization", name: "Mirza Taza Gul Khan Cultural Foundation", url: "https://nuristani.info" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Nuristani Cultural Foundation", item: localeUrl(locale, "") },
          { "@type": "ListItem", position: 2, name: "Articles", item: localeUrl(locale, "articles") },
          { "@type": "ListItem", position: 3, name: titleFor(article, locale), item: localeUrl(locale, `articles/${id}`) },
        ],
      },
    ],
  };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <ArticleDetailClient article={article} />
    </>
  );
}
