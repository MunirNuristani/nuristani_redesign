"use client";

import { useRef, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { phrases } from "@/utils/i18n";

export interface AlphabetLetter {
  letter: string;
  latin: string;
  name: string;
  description: string;
  recordingOgg?: string;
  recordingMp3?: string;
}

// Height of the sticky site header, so anchors and the sticky table head
// land just below it.
const HEADER_OFFSET = "top-[80px] max-[860px]:top-[76px]";

function PlayButton({ playing, label, onClick }: { playing: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`specimen-play !w-[40px] !h-[40px] shrink-0${playing ? " is-playing" : ""}`}
      aria-label={label}
      aria-pressed={playing}
      onClick={onClick}
    >
      {playing ? (
        <svg width="12" height="12" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
          <rect x="0" y="0" width="3" height="10" />
          <rect x="7" y="0" width="3" height="10" />
        </svg>
      ) : (
        <svg width="11" height="12" viewBox="0 0 9 10" fill="currentColor" aria-hidden="true">
          <path d="M0 0L9 5L0 10V0Z" />
        </svg>
      )}
    </button>
  );
}

export default function AlphabetClient({ letters }: { letters: AlphabetLetter[] }) {
  const { state } = useAppContext();
  const { language: lang } = state;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  const toggleAudio = (i: number, src: string) => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (playingIndex === i) {
      audio.pause();
      setPlayingIndex(null);
      return;
    }
    audio.src = src;
    setPlayingIndex(i);
    audio.play().catch(() => setPlayingIndex(null));
  };

  const anchor = (i: number) => `letter-${i}`;

  // The table rows are hidden on phones and the cards on desktop, so jump
  // to whichever version of the letter is actually on screen.
  const jumpTo = (e: React.MouseEvent, i: number) => {
    const row = document.getElementById(anchor(i));
    const card = document.getElementById(`m-${anchor(i)}`);
    const target = row && row.offsetParent ? row : card;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${target.id}`);
  };

  return (
    <>
      <section className="page-hero">
        <div className="hero-bg" />
        <div className="wrap">
          <h1>{phrases.alphabetHeading[lang]}</h1>
          <p className="lede">{phrases.alphabetInfo[lang]}</p>
        </div>
      </section>

      <div className="dict-results" style={{ maxWidth: 1080 }}>
        {/* Letter index: jump straight to any row/card */}
        <nav aria-label={phrases.jumpToLetter[lang]} className="mb-[22px]">
          <ul dir="rtl" className="flex flex-wrap justify-center gap-[6px] list-none p-0 m-0">
            {letters.map((l, i) => (
              <li key={i}>
                <a
                  href={`#${anchor(i)}`}
                  onClick={(e) => jumpTo(e, i)}
                  className="flex items-center justify-center min-w-[44px] h-[44px] px-[8px] rounded-[8px] bg-(--surface) border border-(--line) text-[1.25rem] font-semibold text-(--accent) no-underline hover:border-(--accent)"
                >
                  {l.letter}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop / tablet: full table */}
        <div className="bg-(--surface) border border-(--line) rounded-(--radius) overflow-clip max-[768px]:hidden">
          <table className="w-full border-collapse">
            <thead className={`sticky ${HEADER_OFFSET} z-10`}>
              <tr>
                {[phrases.letter[lang], phrases.latin[lang], phrases.nameOfLetter[lang], phrases.usage[lang], phrases.listen[lang]].map((label, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="bg-(--surface-2) text-[0.85rem] tracking-[0.04em] uppercase text-(--ink-muted) font-semibold px-[18px] py-[14px] text-start align-middle border-b border-(--line)"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {letters.map((l, i) => {
                const src = l.recordingMp3 || l.recordingOgg || "";
                const isLast = i === letters.length - 1;
                const tdBase = `px-[18px] py-[16px] align-top ${isLast ? "" : "border-b border-(--line)"}`;
                return (
                  <tr key={i} id={anchor(i)} className="hover:bg-(--accent-soft) scroll-mt-[140px]">
                    <th scope="row" className={`${tdBase} text-start text-[2.2rem] leading-none font-semibold text-(--accent) w-[1%] whitespace-nowrap`}>{l.letter}</th>
                    <td dir="ltr" className={`${tdBase} text-start font-[family-name:var(--font-latin)] text-[1.1rem] text-(--ink) w-[1%] whitespace-nowrap`}>{l.latin}</td>
                    <td className={`${tdBase} text-start text-[1rem] text-(--ink) w-[1%] whitespace-nowrap`}>{l.name}</td>
                    <td dir="rtl" lang="wbk" className={`${tdBase} text-start text-[1rem] leading-[1.9] text-(--ink) max-w-[60ch]`}>{l.description}</td>
                    <td className={`${tdBase} w-[1%] whitespace-nowrap`}>
                      {src && (
                        <PlayButton
                          playing={playingIndex === i}
                          label={`${phrases.listen[lang]} ${l.letter}`}
                          onClick={() => toggleAudio(i, src)}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Phones: one card per letter (replaces the old "rotate your device" screen) */}
        <ol className="hidden max-[768px]:flex flex-col gap-[12px] list-none p-0 m-0">
          {letters.map((l, i) => {
            const src = l.recordingMp3 || l.recordingOgg || "";
            return (
              <li
                key={i}
                id={`m-${anchor(i)}`}
                className="bg-(--surface) border border-(--line) rounded-(--radius) p-[18px] scroll-mt-[96px]"
              >
                <div className="flex items-center gap-[16px]">
                  <span className="text-[2.6rem] leading-none font-semibold text-(--accent) min-w-[56px] text-center">{l.letter}</span>
                  <div className="flex-1 min-w-0">
                    <p dir="ltr" className="m-0 font-[family-name:var(--font-latin)] text-[1.05rem] text-(--ink)">{l.latin}</p>
                    <p className="m-0 text-[1rem] text-(--ink-muted)">{l.name}</p>
                  </div>
                  {src && (
                    <PlayButton
                      playing={playingIndex === i}
                      label={`${phrases.listen[lang]} ${l.letter}`}
                      onClick={() => toggleAudio(i, src)}
                    />
                  )}
                </div>
                {l.description && (
                  <details className="mt-[12px] border-t border-dashed border-(--line) pt-[10px]">
                    <summary className="cursor-pointer text-[0.95rem] font-semibold text-(--accent) py-[6px]">
                      {phrases.showExamples[lang]}
                    </summary>
                    <p dir="rtl" lang="wbk" className="mt-[6px] mb-0 text-[1rem] leading-[1.9] text-(--ink)">{l.description}</p>
                  </details>
                )}
              </li>
            );
          })}
        </ol>
        <audio ref={audioRef} onEnded={() => setPlayingIndex(null)} onError={() => setPlayingIndex(null)} />
      </div>
    </>
  );
}
