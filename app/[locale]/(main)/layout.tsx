import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./new-theme.css";
import Header from "./_components/Header";
import Footer from "./_components/Footer";
import RouteTransition from "./_components/RouteTransition";
import SkipLink from "./_components/SkipLink";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-sans",
});

const plexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-plex-sans-arabic",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

export default function NewDesignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`new-theme ${plexSans.variable} ${plexSansArabic.variable} ${plexMono.variable} ${newsreader.variable}`}
    >
      <SkipLink />
      <RouteTransition />
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </div>
  );
}
