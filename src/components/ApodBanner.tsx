"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  MessageCircleHeart,
  Send,
  Sparkles,
  Telescope,
} from "lucide-react";
import type { ApodEntry } from "@/lib/types";
import { loadState, saveApodGuess } from "@/lib/storage";

export function ApodBanner() {
  const [apod, setApod] = useState<ApodEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFull, setShowFull] = useState(false);

  const [guess, setGuess] = useState("");
  const [savedGuess, setSavedGuess] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/apod");
        const data = (await res.json()) as ApodEntry & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || "Could not load today's space discovery.");
        }
        if (!cancelled) {
          setApod(data);
          const state = loadState();
          const prevGuess = state.apodGuesses[data.date];
          if (prevGuess) {
            setSavedGuess(prevGuess);
            setGuess(prevGuess);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "NASA's photo telescope is taking a break right now."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSaveGuess(e: React.FormEvent) {
    e.preventDefault();
    if (!apod || !guess.trim()) return;
    saveApodGuess(apod.date, guess.trim());
    setSavedGuess(guess.trim());
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 3000);
  }

  if (loading) {
    return (
      <section className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#121a3b]/80 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
        <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300">
            <Telescope className="h-8 w-8 animate-bounce" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Zooming into today&apos;s real NASA photo...
            </h2>
            <p className="mt-1 text-sm text-cyan-200/80">
              Checking the cosmos for something awesome!
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error || !apod) {
    return (
      <section className="overflow-hidden rounded-3xl border border-amber-400/30 bg-[#141d42]/80 p-6 text-center shadow-xl">
        <Telescope className="mx-auto h-10 w-10 text-amber-300" />
        <h2 className="font-display mt-2 text-2xl font-bold text-white">
          Today&apos;s Real Space Discovery
        </h2>
        <p className="mt-2 text-slate-300">{error || "No discovery available right now."}</p>
        <p className="mt-2 text-xs text-cyan-300">
          Your 5 space missions below are ready to blast off!
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#141d46]/95 via-[#10183a]/95 to-[#16214c]/95 shadow-2xl shadow-cyan-950/50 backdrop-blur-sm">
      <div className="grid gap-0 lg:grid-cols-12">
        {/* Media Side */}
        <div className="relative min-h-[260px] bg-slate-950 lg:col-span-6 lg:min-h-[360px]">
          {apod.mediaType === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={apod.url}
              alt={apod.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <iframe
              src={apod.url}
              title={apod.title}
              className="h-full min-h-[280px] w-full"
              allowFullScreen
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/85 to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-lg">
              <Sparkles className="h-3.5 w-3.5" />
              Today&apos;s Real Space Discovery
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-cyan-200 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5" />
              {apod.date}
            </span>
          </div>
          {apod.copyright && (
            <span className="absolute bottom-3 left-4 rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-sm">
              Credit: {apod.copyright}
            </span>
          )}
        </div>

        {/* Kid-Friendly Story + Guess Input Side */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <span>{apod.source}</span>
              {apod.fallbackNote && (
                <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 text-[10px] text-cyan-200">
                  Live Backup Feed
                </span>
              )}
            </div>
            <h1 className="font-display mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
              {apod.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg">
              {apod.summary}
            </p>

            {apod.fallbackNote && (
              <p className="mt-2 text-xs text-amber-200/80">{apod.fallbackNote}</p>
            )}

            <button
              type="button"
              onClick={() => setShowFull((v) => !v)}
              className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-cyan-300 transition hover:text-cyan-200"
            >
              {showFull ? (
                <>
                  Hide full NASA notes <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Read full NASA notes <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>

            {showFull && (
              <p className="mt-2 max-h-36 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-sm leading-relaxed text-slate-300">
                {apod.fullExplanation}
              </p>
            )}
          </div>

          {/* Interactive Kid Guess Input */}
          <form
            onSubmit={handleSaveGuess}
            className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4"
          >
            <label
              htmlFor="apod-guess"
              className="flex items-center gap-2 text-sm font-extrabold text-emerald-200"
            >
              <MessageCircleHeart className="h-4 w-4 text-emerald-300" />
              What do you think this looks like?
            </label>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="apod-guess"
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="e.g., A giant glowing dragon in space!"
                className="flex-1 rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-sm font-semibold text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
              />
              <button
                type="submit"
                disabled={!guess.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Save Idea
              </button>
            </div>
            {(savedGuess || justSaved) && (
              <p className="mt-2.5 text-xs font-bold text-emerald-200">
                {justSaved ? "🌟 Awesome imagination! Saved to your Space Log: " : "Your saved guess: "}
                <span className="italic text-white">&ldquo;{savedGuess}&rdquo;</span>
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
