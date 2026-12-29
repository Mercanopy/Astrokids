"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { LessonCard } from "@/lib/types";

interface LessonViewerProps {
  cards: LessonCard[];
  onFinished: () => void;
}

const CARD_THEMES = [
  "from-cyan-500/20 via-[#15224c] to-[#111938] border-cyan-400/40",
  "from-amber-500/20 via-[#1d2044] to-[#111938] border-amber-400/40",
  "from-rose-500/20 via-[#1e1a42] to-[#10253b] border-rose-400/45",
];

export function LessonViewer({ cards, onFinished }: LessonViewerProps) {
  const [index, setIndex] = useState(0);
  const current = cards[index];
  const isFirst = index === 0;
  const isLast = index === cards.length - 1;
  const isMythBuster =
    current?.cardType === "myth-buster" || (isLast && Boolean(current?.myth));

  if (!current) return null;

  return (
    <section className="rounded-3xl border border-white/15 bg-[#10183a]/90 p-5 shadow-2xl sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              isMythBuster
                ? "bg-rose-500/20 text-rose-300"
                : "bg-cyan-400/20 text-cyan-300"
            }`}
          >
            {isMythBuster ? (
              <ShieldAlert className="h-5 w-5" />
            ) : (
              <BookOpen className="h-5 w-5" />
            )}
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              {isMythBuster ? "Myth vs. Real Science!" : "Step-by-Step Story Cards"}
            </h2>
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                isMythBuster ? "text-rose-300" : "text-cyan-300"
              }`}
            >
              Card {index + 1} of {cards.length}
              {isMythBuster ? " • Final Myth-Buster Card" : ""}
            </p>
          </div>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center gap-2">
          {cards.map((c, i) => {
            const isMythDot = c.cardType === "myth-buster" || i === cards.length - 1;
            return (
              <button
                key={c.heading}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={isMythDot ? `Go to card ${i + 1}: Myth Buster` : `Go to card ${i + 1}`}
                title={isMythDot ? "Myth Buster!" : `Card ${i + 1}`}
                className={`h-3.5 rounded-full transition-all ${
                  i === index
                    ? isMythDot
                      ? "w-10 bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.75)]"
                      : "w-10 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]"
                    : i < index
                    ? "w-3.5 bg-emerald-400"
                    : isMythDot
                    ? "w-3.5 bg-rose-400/45 hover:bg-rose-400/80"
                    : "w-3.5 bg-slate-600 hover:bg-slate-400"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Active Card */}
      <div
        key={index}
        className={`animate-bounce-in rounded-3xl border bg-gradient-to-br p-6 sm:p-8 ${
          CARD_THEMES[isMythBuster ? 2 : index % 2]
        }`}
      >
        {isMythBuster && (
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-200">
            <ShieldAlert className="h-4 w-4 text-rose-300" />
            Movie &amp; Folklore Myth Buster!
          </div>
        )}

        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-950/60 text-4xl shadow-inner">
            {current.emoji || (isMythBuster ? "🕵️" : "🚀")}
          </div>
          <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {current.heading}
          </h3>
        </div>

        {isMythBuster && current.myth ? (
          <div className="mt-5 space-y-4">
            {/* Popular Myth Callout */}
            <div className="rounded-2xl border border-rose-400/45 bg-rose-950/55 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-300">
                <XCircle className="h-4 w-4 text-rose-400" />
                MYTH — Not True! (What movies or stories say)
              </div>
              <p className="mt-1.5 text-base font-bold text-rose-50 sm:text-lg">
                &ldquo;{current.myth}&rdquo;
              </p>
            </div>

            {/* Real Science Truth */}
            <div className="rounded-2xl border border-emerald-400/45 bg-emerald-950/45 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                THE REAL SCIENCE TRUTH
              </div>
              <p className="mt-1.5 text-lg leading-relaxed text-slate-100 sm:text-xl">
                {current.body}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-lg leading-relaxed text-slate-100 sm:text-xl">
            {current.body}
          </p>
        )}

        {/* Fun Fact Box — shown on EVERY card, including Myth-Buster */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/15 p-4">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Whoa! Fun Fact
            </span>
            <p className="mt-0.5 text-sm font-semibold text-amber-50 sm:text-base">
              {current.funFact}
            </p>
          </div>
        </div>
      </div>

      {/* Big Friendly Navigation Buttons */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={isFirst}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>

        {!isLast ? (
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(cards.length - 1, i + 1))}
            className={`inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-base font-extrabold text-slate-950 shadow-lg transition hover:scale-[1.02] ${
              index === cards.length - 2
                ? "bg-gradient-to-r from-rose-400 to-amber-400 shadow-rose-400/25 hover:from-rose-300 hover:to-amber-300"
                : "bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-cyan-400/25 hover:from-cyan-300 hover:to-emerald-300"
            }`}
          >
            {index === cards.length - 2 ? "Next: Bust a Space Myth!" : "Next Card"}
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinished}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-8 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-400/30 transition hover:scale-[1.02] hover:from-amber-300 hover:to-orange-300"
          >
            <CheckCircle2 className="h-5 w-5" />
            Ready for the Space Quiz!
          </button>
        )}
      </div>
    </section>
  );
}
