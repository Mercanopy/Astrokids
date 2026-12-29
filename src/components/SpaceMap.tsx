"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { getPreviousMission, MISSIONS } from "@/lib/missions";
import { loadState, DEFAULT_STATE } from "@/lib/storage";
import type { CosmicStorageState } from "@/lib/types";
import { PlanetAvatar } from "./PlanetAvatar";

export function SpaceMap() {
  const [state, setState] = useState<CosmicStorageState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setState(loadState());
      setHydrated(true);
    };
    sync();
    window.addEventListener("cosmic-storage-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cosmic-storage-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const completedAll = MISSIONS.every((m) => state.progress[m.id]?.completed);

  return (
    <section className="mt-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            Your Cosmic Journey
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Mission <span className="text-amber-300">Space Map</span>
          </h2>
          <p className="mt-1 max-w-xl text-base text-slate-300">
            Start at The Sun, score at least 2 / 4 stars on each quiz, and unlock every world all the way to Saturn!
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/constellations"
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-3 text-sm font-extrabold text-amber-200 transition hover:bg-amber-400/25"
          >
            ✨ Draw Constellations
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/game"
            className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-400/15 px-4 py-3 text-sm font-extrabold text-emerald-200 transition hover:bg-emerald-400/25"
          >
            🧪 Planet Builder Lab
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {hydrated && completedAll && (
        <div className="animate-bounce-in mb-8 flex flex-col items-center gap-3 rounded-3xl border border-amber-400/50 bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-cyan-500/20 p-6 text-center sm:flex-row sm:text-left">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40">
            <Trophy className="h-9 w-9" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-amber-200">
              Junior Master Astronomer Unlocked!
            </h3>
            <p className="text-slate-200">
              Whoa! You completed all 5 Cosmic Thinkers missions! Replay any world anytime or invent new galaxies in the Planet Builder Lab!
            </p>
          </div>
        </div>
      )}

      {/* Sequential glowing space path */}
      <div className="relative space-y-6">
        {/* Vertical dashed orbit line on mobile/desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 left-10 top-12 hidden border-l-4 border-dashed border-cyan-400/25 md:block md:left-1/2 md:-translate-x-1/2"
        />

        {MISSIONS.map((mission, idx) => {
          const isUnlocked =
            mission.id === "soleil" || state.unlockedIds.includes(mission.id);
          const progress = state.progress[mission.id];
          const isCompleted = Boolean(progress?.completed);
          const prev = getPreviousMission(mission.id);
          const isRight = idx % 2 === 1;

          const cardInner = (
            <div
              className={`group relative overflow-hidden rounded-3xl border p-5 transition-all duration-300 sm:p-6 ${
                isUnlocked
                  ? isCompleted
                    ? "border-emerald-400/50 bg-gradient-to-br from-[#16274a]/95 to-[#101c3a]/95 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-500/20"
                    : "border-cyan-400/40 bg-gradient-to-br from-[#162049]/95 to-[#101736]/95 hover:-translate-y-1 hover:border-amber-300 hover:shadow-2xl hover:shadow-amber-400/20"
                  : "border-white/10 bg-slate-900/65 opacity-85"
              }`}
            >
              {/* Order badge */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
                    isUnlocked
                      ? mission.badgeColor
                      : "border-white/15 bg-white/5 text-slate-400"
                  }`}
                >
                  Class {mission.order} of {MISSIONS.length}
                </span>

                {isCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Passed • {progress?.bestScore}/{progress?.totalQuestions || 4} Stars
                  </span>
                ) : isUnlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    Ready to Launch
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-300">
                    <Lock className="h-3.5 w-3.5 text-amber-300" />
                    Locked
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                <div className="relative shrink-0">
                  <PlanetAvatar
                    id={mission.id}
                    size="md"
                    locked={!isUnlocked}
                    className={
                      isUnlocked
                        ? "transition-transform duration-300 group-hover:scale-110"
                        : ""
                    }
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-300/60 bg-slate-950/85 text-amber-300 shadow-lg">
                        <Lock className="h-6 w-6" />
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {mission.name}
                  </h3>
                  <p className="text-sm font-bold text-cyan-300">
                    {mission.subtitle}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-300 sm:text-base">
                    {mission.tagline}
                  </p>

                  {/* Stars row when attempted */}
                  {progress && (
                    <div className="mt-3 flex items-center justify-center gap-1 sm:justify-start">
                      {[1, 2, 3, 4].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`h-5 w-5 ${
                            starIdx <= progress.bestScore
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {isUnlocked ? (
                    <div className="mt-4">
                      <span className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-400/20 transition group-hover:from-amber-300 group-hover:to-orange-300">
                        {isCompleted ? "Revisit Mission" : "Start Mission"}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-200">
                      <Lock className="h-3.5 w-3.5" />
                      Complete Class {prev?.order}: {prev?.name} (score 2/4+) to unlock!
                    </p>
                  )}
                </div>
              </div>
            </div>
          );

          return (
            <div
              key={mission.id}
              className={`relative md:grid md:grid-cols-2 md:items-center md:gap-10 ${
                isRight ? "" : ""
              }`}
            >
              {/* Glowing center milestone dot on desktop */}
              <div
                aria-hidden="true"
                className={`absolute left-1/2 top-1/2 hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#0b112c] md:block ${
                  isCompleted
                    ? "bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.8)]"
                    : isUnlocked
                    ? "bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.8)]"
                    : "bg-slate-600"
                }`}
              />

              <div className={isRight ? "md:col-start-2" : "md:col-start-1"}>
                {isUnlocked ? (
                  <Link href={`/class/${mission.id}`} className="block focus:outline-none">
                    {cardInner}
                  </Link>
                ) : (
                  cardInner
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
