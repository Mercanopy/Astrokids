"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Laugh,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  getLevelMissions,
  getLevelStatus,
  getPreviousMission,
  isMissionUnlocked,
  LEVEL_MAP,
  LEVELS,
} from "@/lib/curriculum";
import { DEFAULT_STATE, loadState } from "@/lib/storage";
import type { CosmicStorageState, LevelId, LevelStatus } from "@/lib/types";
import { TopicVisual } from "./TopicVisual";
import { CertificateModal } from "./CertificateModal";

export function SpaceMap() {
  const [state, setState] = useState<CosmicStorageState>(DEFAULT_STATE);
  const [activeLevel, setActiveLevel] = useState<LevelId>(1);
  const [certStatus, setCertStatus] = useState<LevelStatus | null>(null);

  useEffect(() => {
    const sync = () => {
      const next = loadState();
      setState(next);
    };
    sync();

    // Respect ?level=N query parameter when returning from a class
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qLevel = Number(params.get("level"));
      if (qLevel >= 1 && qLevel <= 6) {
        setActiveLevel(qLevel as LevelId);
      }
    }

    window.addEventListener("cosmic-storage-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cosmic-storage-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const levelDef = LEVEL_MAP[activeLevel];
  const levelStatus = getLevelStatus(activeLevel, state);
  const missions = getLevelMissions(activeLevel, false);

  return (
    <section className="mt-10 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            6-Level Cosmic Academy
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Mission <span className="text-amber-300">Space Map</span>
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-300 sm:text-base">
            Pass each exam + submit your <strong className="text-amber-200">mandatory Philosophical Reflection</strong> to unlock the next world. Score <strong className="text-yellow-300">95%+</strong> average to win a level&apos;s Golden Supernova Trophy!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/medals"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-purple-400/40 bg-purple-400/15 px-4 py-2.5 text-xs font-extrabold text-purple-200 hover:bg-purple-400/25 sm:text-sm"
          >
            <Award className="h-4 w-4" />
            Medals &amp; Certificates
          </Link>
          <Link
            href="/constellations"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25 sm:text-sm"
          >
            ✨ Star Studio
          </Link>
          <Link
            href="/game"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-400/40 bg-emerald-400/15 px-4 py-2.5 text-xs font-extrabold text-emerald-200 hover:bg-emerald-400/25 sm:text-sm"
          >
            🧪 Planet Lab
          </Link>
        </div>
      </div>

      {/* 6-Level Progression Ribbon */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {LEVELS.map((lvl) => {
          const st = getLevelStatus(lvl.id, state);
          const isSelected = activeLevel === lvl.id;

          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setActiveLevel(lvl.id)}
              className={`relative rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? "scale-[1.02] border-amber-300 bg-gradient-to-br from-amber-500/20 via-[#192452] to-[#11193b] shadow-xl shadow-amber-400/15"
                  : st.unlocked
                  ? "border-white/15 bg-[#111a3e]/85 hover:border-cyan-300/60"
                  : "border-white/10 bg-slate-950/60 opacity-75 hover:opacity-95"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{st.unlocked ? lvl.medalEmoji : "🔒"}</span>
                {st.hasTrophy95 ? (
                  <Trophy className="h-4 w-4 text-yellow-300" />
                ) : st.hasMedal ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                ) : !st.unlocked ? (
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                ) : null}
              </div>
              <p className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                Level {lvl.id}
              </p>
              <p className="font-display truncate text-sm font-bold text-white">
                {lvl.shortTitle}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${st.progressPct}%` }}
                  className={`h-full rounded-full transition-all ${
                    st.completed ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
              </div>
              <p className="mt-1 text-[10px] font-bold text-slate-300">
                {st.completedCount} / {st.requiredCount} done • {lvl.cardCount} cards
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Level Banner */}
      <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#16214c]/95 via-[#10183a]/95 to-[#152447]/95 p-6 shadow-2xl">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${levelDef.badgeColor}`}
              >
                {levelDef.medalEmoji} {levelDef.medalName}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-cyan-200">
                {levelDef.cardCount} Cards &amp; {levelDef.quizCount} Quiz Questions per mission
              </span>
              {levelStatus.hasTrophy95 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                  <Trophy className="h-3.5 w-3.5" />
                  95%+ Trophy Earned!
                </span>
              )}
            </div>
            <h3 className="font-display mt-2.5 text-2xl font-bold text-white sm:text-3xl">
              {levelDef.title}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-200 sm:text-base">
              {levelDef.description}
            </p>
            {levelDef.introFact && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                {levelDef.introFact}
              </p>
            )}
          </div>

          <div className="shrink-0">
            {levelStatus.completed ? (
              <button
                type="button"
                onClick={() => setCertStatus(levelStatus)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-yellow-400 to-amber-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-amber-400/25 transition hover:scale-105"
              >
                <Award className="h-5 w-5" />
                View Medal &amp; Certificate!
              </button>
            ) : !levelStatus.unlocked ? (
              <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-center text-xs font-bold text-amber-200">
                <Lock className="mx-auto mb-1 h-5 w-5" />
                Complete Level {activeLevel - 1} to unlock!
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-center">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                  Progress
                </p>
                <p className="font-display text-2xl font-bold text-white">
                  {levelStatus.completedCount} / {levelStatus.requiredCount}
                </p>
                {levelStatus.avgAccuracy > 0 && (
                  <p className="text-[11px] font-bold text-amber-200">
                    Avg Accuracy: {levelStatus.avgAccuracy}%
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Special Star Size Spectrum for Level 3 */}
        {activeLevel === 3 && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 p-4">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Star Size &amp; Color Ladder (Smallest → Biggest!)
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-red-300">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> Red Dwarf
              </span>
              <span className="text-slate-500">→</span>
              <span className="flex items-center gap-1.5 text-orange-300">
                <span className="h-3 w-3 rounded-full bg-orange-400" /> Orange
              </span>
              <span className="text-slate-500">→</span>
              <span className="flex items-center gap-1.5 text-yellow-300">
                <span className="h-3.5 w-3.5 rounded-full bg-yellow-300" /> Yellow (Sun!)
              </span>
              <span className="text-slate-500">→</span>
              <span className="flex items-center gap-1.5 text-sky-300">
                <span className="h-4 w-4 rounded-full bg-sky-300" /> White / Blue
              </span>
              <span className="text-slate-500">→</span>
              <span className="flex items-center gap-1.5 text-amber-300">
                <span className="h-5 w-5 rounded-full bg-amber-400" /> Giant
              </span>
              <span className="text-slate-500">→</span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="h-6 w-6 rounded-full bg-rose-500 ring-2 ring-rose-300/60" /> Hypergiant!
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Mission Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {missions.map((mission) => {
          const unlocked = isMissionUnlocked(mission.id, state);
          const progress = state.progress[mission.id];
          const isCompleted = Boolean(progress?.completed);
          const prev = getPreviousMission(mission.id);
          const needsReflection =
            Boolean(progress?.quizPassed) && !progress?.reflectionDone;

          const cardContent = (
            <div
              className={`group flex h-full flex-col justify-between rounded-3xl border p-4 transition-all duration-300 ${
                unlocked
                  ? isCompleted
                    ? "border-emerald-400/50 bg-gradient-to-br from-[#16274a]/95 to-[#101c3a]/95 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-500/15"
                    : needsReflection
                    ? "border-amber-400/55 bg-gradient-to-br from-[#282046]/95 to-[#121a3b]/95 hover:-translate-y-1"
                    : "border-cyan-400/35 bg-gradient-to-br from-[#152049]/95 to-[#0f1734]/95 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl"
                  : "border-white/10 bg-slate-900/60 opacity-75"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
                    #{mission.order}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {progress?.bestAccuracy ?? 100}%
                    </span>
                  ) : needsReflection ? (
                    <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                      Reflect!
                    </span>
                  ) : !unlocked ? (
                    <Lock className="h-3.5 w-3.5 text-amber-300" />
                  ) : null}
                </div>

                <div className="my-4 flex justify-center">
                  <TopicVisual
                    mission={mission}
                    size="md"
                    locked={!unlocked}
                    className={
                      unlocked
                        ? "transition-transform duration-300 group-hover:scale-110"
                        : ""
                    }
                  />
                </div>

                <h4 className="font-display text-xl font-bold text-white">
                  {mission.name}
                </h4>
                <p className="text-xs font-bold text-cyan-300">
                  {mission.subtitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {mission.tagline}
                </p>

                {mission.category === "constellation" && (
                  <p className="mt-2 text-[11px] font-bold text-amber-200">
                    Best: {mission.constellationSeason} • ★ {mission.brightestStar}
                  </p>
                )}

                {mission.funJoke && unlocked && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-fuchsia-500/10 p-2 text-[11px] font-semibold text-fuchsia-200">
                    <Laugh className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{mission.funJoke}</span>
                  </p>
                )}
              </div>

              <div className="mt-4">
                {unlocked ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-3 py-2.5 text-xs font-extrabold text-slate-950 transition group-hover:from-amber-300 group-hover:to-orange-300">
                    {isCompleted ? "Revisit" : needsReflection ? "Finish Reflection" : "Launch Mission"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <p className="rounded-xl bg-amber-400/10 px-2.5 py-2 text-center text-[11px] font-bold text-amber-200">
                    {!levelStatus.unlocked
                      ? `Unlock Level ${activeLevel - 1} first`
                      : `Complete ${prev?.name} + reflection`}
                  </p>
                )}
              </div>
            </div>
          );

          return unlocked ? (
            <Link key={mission.id} href={`/class/${mission.id}`} className="block h-full">
              {cardContent}
            </Link>
          ) : (
            <div key={mission.id} className="h-full">
              {cardContent}
            </div>
          );
        })}
      </div>

      {/* Certificate Modal */}
      {certStatus && (
        <CertificateModal
          status={certStatus}
          explorerName={state.explorerName}
          onNameChange={(n) => setState((prev) => ({ ...prev, explorerName: n }))}
          onClose={() => setCertStatus(null)}
        />
      )}
    </section>
  );
}
