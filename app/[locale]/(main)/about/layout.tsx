import { Metadata } from "next";
import { Locale, localeUrl, buildLanguageAlternates } from "@/utils/locales";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return {
    title: "About the Foundation",
    description:
      "The Mirza Taza Gul Khan Cultural Foundation gathers and presents information about Nuristan's history, language and culture.",
    openGraph: {
      title: "About - Mirza Taza Gul Khan Cultural Foundation",
      description: "Who we are and what you can find on nuristani.info",
      url: localeUrl(locale, "about"),
      type: "website",
    },
    alternates: {
      canonical: localeUrl(locale, "about"),
      languages: buildLanguageAlternates("about"),
    },
  };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
