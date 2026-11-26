"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { playSfx } from "@/lib/audio";

export const MASCOT_LINES = [
  "Welcome to Sakura Alley.",
  "Use Decorate to rearrange tables and boost your Charm score.",
  "Click any placed item in Decorate mode to move it, or right-click to store it.",
  "Lanterns light up automatically as evening arrives.",
  "Press R while placing furniture to rotate its footprint.",
] as const;

interface MangaBubbleProps {
  lineIndex: number;
  onNextLine: () => void;
}

export function MangaBubble({ lineIndex, onNextLine }: MangaBubbleProps) {
  const fullText = MASCOT_LINES[lineIndex % MASCOT_LINES.length] ?? MASCOT_LINES[0];
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    setVisibleChars(0);
    let count = 0;

    const timer = window.setInterval(() => {
      count += 1;
      setVisibleChars(count);
      if (count % 4 === 1 && count <= fullText.length) {
        playSfx("manga-blip");
      }
      if (count >= fullText.length) {
        window.clearInterval(timer);
      }
    }, 26);

    return () => window.clearInterval(timer);
  }, [fullText, lineIndex]);

  const handleClick = () => {
    if (visibleChars < fullText.length) {
      setVisibleChars(fullText.length);
      return;
    }
    playSfx("ui-click");
    onNextLine();
  };

  return (
    <button
      key={lineIndex}
      type="button"
      onClick={handleClick}
      title="Click for next line"
      className="animate-manga-pop relative max-w-[235px] text-left rounded-2xl border-[2.5px] border-ink bg-cream-soft px-3.5 py-2.5 shadow-[0_4px_0_rgba(59,40,32,0.2)] cursor-pointer select-none group overflow-visible"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 top-1.5 h-6 w-10 opacity-20"
        style={{
          backgroundImage: "radial-gradient(var(--color-ink) 1.25px, transparent 1.25px)",
          backgroundSize: "5px 5px",
        }}
      />

      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sakura-deep mb-0.5">
        <Sparkles className="h-2.5 w-2.5" />
        <span>Mochi</span>
      </div>

      <p className="text-xs font-medium leading-snug text-ink min-h-[2.1rem]">
        {fullText.slice(0, visibleChars)}
        {visibleChars < fullText.length ? (
          <span className="inline-block w-1.5 h-3 ml-0.5 bg-sakura-deep align-middle animate-pulse" />
        ) : null}
      </p>

      <div className="mt-1 text-[10px] font-semibold text-ink-muted/80 group-hover:text-walnut transition">
        {visibleChars < fullText.length ? "tap to skip" : "tap for more ▸"}
      </div>

      <svg
        width="18"
        height="14"
        viewBox="0 0 18 14"
        className="absolute -bottom-[12px] left-6 pointer-events-none"
      >
        <path
          d="M2 0 L8 12 L15 0 Z"
          fill="var(--color-cream-soft)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M1 0 H16" stroke="var(--color-cream-soft)" strokeWidth="3.5" />
      </svg>
    </button>
  );
}
