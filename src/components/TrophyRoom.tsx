"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Lock, Sparkles, Trophy } from "lucide-react";
import { getLevelStatus, LEVELS } from "@/lib/curriculum";
import { DEFAULT_STATE, loadState, setExplorerName } from "@/lib/storage";
import type { CosmicStorageState, LevelStatus } from "@/lib/types";
import { CertificateModal } from "./CertificateModal";

export function TrophyRoom() {
  const [state, setState] = useState<CosmicStorageState>(DEFAULT_STATE);
  const [activeCert, setActiveCert] = useState<LevelStatus | null>(null);

  useEffect(() => {
    const sync = () => setState(loadState());
    sync();
    window.addEventListener("cosmic-storage-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cosmic-storage-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const statuses = LEVELS.map((l) => getLevelStatus(l.id, state));
  const medalsEarned = statuses.filter((s) => s.hasMedal).length;
  const trophiesEarned = statuses.filter((s) => s.hasTrophy95).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#1b2250]/95 via-[#11193b]/95 to-[#16254a]/95 p-6 shadow-2xl sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-200">
            <Trophy className="h-3.5 w-3.5" />
            Awards &amp; Certificates
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Medals &amp; <span className="text-amber-300">Trophy Hall</span>
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-300 sm:text-base">
            Finish each level to win its official <strong className="text-emerald-200">Medal &amp; Printable Certificate</strong>. Score <strong className="text-yellow-300">95%+ average</strong> on a level&apos;s missions to earn its sparkling <strong className="text-yellow-200">Golden Supernova Trophy</strong>!
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex gap-3">
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/15 px-4 py-2 text-center">
              <p className="font-display text-2xl font-bold text-emerald-200">
                {medalsEarned} / 6
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Medals
              </p>
            </div>
            <div className="rounded-2xl border border-yellow-400/40 bg-yellow-400/15 px-4 py-2 text-center">
              <p className="font-display text-2xl font-bold text-yellow-200">
                {trophiesEarned} / 6
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                95%+ Trophies
              </p>
            </div>
          </div>
          <input
            type="text"
            maxLength={36}
            value={state.explorerName}
            onChange={(e) => {
              const val = e.target.value;
              setState((prev) => ({ ...prev, explorerName: val }));
              setExplorerName(val);
            }}
            aria-label="Explorer name for certificates"
            placeholder="Your Explorer Name"
            className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs font-bold text-white sm:w-56"
          />
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {statuses.map((st) => (
          <div
            key={st.level.id}
            className={`flex flex-col justify-between rounded-3xl border p-6 shadow-xl ${
              st.hasTrophy95
                ? "border-yellow-300/65 bg-gradient-to-br from-yellow-400/15 via-[#18214e] to-[#111938]"
                : st.hasMedal
                ? "border-emerald-400/50 bg-gradient-to-br from-emerald-500/15 via-[#15224c] to-[#10183a]"
                : "border-white/10 bg-[#10183a]/75"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-cyan-200">
                  Level {st.level.id}
                </span>
                {st.hasTrophy95 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-[11px] font-extrabold text-slate-950">
                    <Trophy className="h-3.5 w-3.5" />
                    95%+ Trophy
                  </span>
                ) : st.hasMedal ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Earned!
                  </span>
                ) : (
                  <Lock className="h-4 w-4 text-slate-400" />
                )}
              </div>

              <div className="my-5 flex items-center justify-center gap-3">
                <span
                  className={`flex h-20 w-20 items-center justify-center rounded-full text-4xl ring-4 ${
                    st.hasMedal
                      ? "bg-amber-400/20 ring-amber-400/60"
                      : "bg-slate-800/70 opacity-45 grayscale ring-slate-700"
                  }`}
                >
                  {st.level.medalEmoji}
                </span>
                {st.hasTrophy95 && (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400/25 text-yellow-300 ring-4 ring-yellow-300">
                    <Trophy className="h-9 w-9" />
                  </span>
                )}
              </div>

              <h2 className="font-display text-center text-xl font-bold text-white">
                {st.level.medalName}
              </h2>
              <p className="mt-1 text-center text-xs font-bold text-cyan-300">
                {st.level.certificateTitle}
              </p>

              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>
                    {st.completedCount} / {st.requiredCount} missions
                  </span>
                  <span>Accuracy: {st.avgAccuracy}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    style={{ width: `${st.progressPct}%` }}
                    className={`h-full rounded-full ${
                      st.hasMedal ? "bg-emerald-400" : "bg-amber-400"
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5">
              {st.hasMedal ? (
                <button
                  type="button"
                  onClick={() => setActiveCert(st)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-3 text-sm font-extrabold text-slate-950 hover:scale-[1.02]"
                >
                  <Award className="h-4 w-4" />
                  Open Certificate
                </button>
              ) : (
                <Link
                  href={`/?level=${st.level.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  <Sparkles className="h-4 w-4" />
                  {st.unlocked ? `Explore Level ${st.level.id}` : `View Level ${st.level.id}`}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {activeCert && (
        <CertificateModal
          status={activeCert}
          explorerName={state.explorerName}
          onNameChange={(n) => setState((prev) => ({ ...prev, explorerName: n }))}
          onClose={() => setActiveCert(null)}
        />
      )}
    </div>
  );
}
