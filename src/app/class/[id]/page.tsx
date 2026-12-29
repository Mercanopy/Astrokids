"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Compass,
  Gauge,
  Globe,
  Lock,
  Moon,
  RefreshCw,
  Ruler,
  Thermometer,
  Weight,
} from "lucide-react";
import {
  getNextMission,
  getPreviousMission,
  isValidMissionId,
  MISSION_MAP,
} from "@/lib/missions";
import { cacheLesson, clearCachedLesson, loadState } from "@/lib/storage";
import type { GeneratedLesson, MissionId } from "@/lib/types";
import { PlanetAvatar } from "@/components/PlanetAvatar";
import { MissionLoader } from "@/components/MissionLoader";
import { LessonViewer } from "@/components/LessonViewer";
import { SpaceCinema } from "@/components/SpaceCinema";
import { TheoryJournal } from "@/components/TheoryJournal";
import { MissionQuiz } from "@/components/MissionQuiz";

export default function ClassMissionPage() {
  const params = useParams<{ id: string }>();
  const rawId = typeof params?.id === "string" ? params.id.toLowerCase() : "";
  const valid = isValidMissionId(rawId);
  const missionId: MissionId | null = valid ? rawId : null;
  const mission = missionId ? MISSION_MAP[missionId] : null;
  const nextMission = missionId ? getNextMission(missionId) : null;
  const prevMission = missionId ? getPreviousMission(missionId) : null;

  const [unlocked, setUnlocked] = useState(true);
  const [lesson, setLesson] = useState<GeneratedLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const quizRef = useRef<HTMLDivElement | null>(null);
  const requestedIdRef = useRef<string | null>(null);

  const generateFreshLesson = useCallback(async (id: MissionId, forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId: id, forceRefresh }),
      });
      const data = (await res.json()) as GeneratedLesson & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not prepare this space mission.");
      }
      cacheLesson(data);
      setLesson(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong reaching NASA and Gemini."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!missionId) {
      setLoading(false);
      return;
    }

    const state = loadState();
    const isUnlocked =
      missionId === "soleil" || state.unlockedIds.includes(missionId);
    setUnlocked(isUnlocked);

    if (!isUnlocked) {
      setLoading(false);
      return;
    }

    const cached = state.lessons[missionId];
    const hasMythBuster = cached?.lessonCards?.some(
      (c) => c.cardType === "myth-buster" && Boolean(c.myth)
    );
    if (cached && hasMythBuster) {
      setLesson(cached);
      setLoading(false);
      return;
    }

    if (requestedIdRef.current === missionId) return;
    requestedIdRef.current = missionId;

    generateFreshLesson(missionId);
  }, [missionId, generateFreshLesson]);

  if (!valid || !mission || !missionId) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-white/15 bg-[#121a3e]/90 p-8 text-center shadow-2xl">
        <Compass className="mx-auto h-12 w-12 text-amber-300" />
        <h1 className="font-display mt-3 text-3xl font-bold text-white">
          Planet Not Found
        </h1>
        <p className="mt-2 text-slate-300">
          That mission coordinate isn&apos;t on our star chart yet!
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3 font-extrabold text-slate-950"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Space Map
        </Link>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-amber-400/35 bg-[#121a3e]/90 p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-amber-400/40 bg-slate-950/60">
          <Lock className="h-10 w-10 text-amber-300" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-bold text-white">
          Class {mission.order}: {mission.name} is Locked
        </h1>
        <p className="mt-2 text-base text-slate-300">
          Complete{" "}
          <span className="font-bold text-amber-200">
            Class {prevMission?.order}: {prevMission?.name}
          </span>{" "}
          and score at least 2 / 4 stars on the quiz to unlock this planet!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {prevMission && (
            <Link
              href={`/class/${prevMission.id}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-extrabold text-slate-950 hover:bg-amber-300"
            >
              Go to {prevMission.name}
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-6 py-3 font-bold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
            Space Map
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Back Bar & Mission Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-slate-100 transition hover:bg-white/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Space Map
        </Link>

        {lesson && !loading && (
          <button
            type="button"
            onClick={() => {
              clearCachedLesson(missionId);
              requestedIdRef.current = missionId;
              generateFreshLesson(missionId, true);
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-xs font-extrabold text-cyan-200 transition hover:bg-cyan-400/20"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh with New Live NASA Data
          </button>
        )}
      </div>

      {/* Hero Mission Header */}
      <header className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#16214c]/95 via-[#10183a]/95 to-[#152447]/95 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <PlanetAvatar id={mission.id} size="lg" className="animate-float shrink-0" />
          <div className="flex-1">
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${mission.badgeColor}`}
            >
              Class {mission.order} of 5 • {mission.name}
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              {lesson ? lesson.title : mission.subtitle}
            </h1>
            <p className="mt-2 text-base text-slate-300 sm:text-lg">
              {mission.tagline}
            </p>
            {lesson && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-cyan-200">
                <Globe className="h-3.5 w-3.5" />
                Live data source: {lesson.facts.source}
              </p>
            )}
          </div>
        </div>

        {/* Live Scientific Facts Strip */}
        {lesson && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { icon: Gauge, label: "Gravity", value: lesson.facts.gravity },
              { icon: Thermometer, label: "Temperature", value: lesson.facts.temperature },
              { icon: Moon, label: "Moons", value: lesson.facts.moonsCount },
              { icon: Ruler, label: "Radius", value: lesson.facts.radius },
              { icon: Weight, label: "Mass", value: lesson.facts.mass },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-slate-950/50 p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </div>
                <p className="mt-1 text-sm font-bold text-white break-words">
                  {value}
                </p>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Loading State */}
      {loading && <MissionLoader missionName={mission.name} />}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-3xl border border-rose-400/40 bg-rose-950/40 p-8 text-center shadow-xl">
          <h2 className="font-display text-2xl font-bold text-white">
            Houston, we hit a tiny snag!
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm font-semibold text-rose-100 sm:text-base">
            {error}
          </p>
          <p className="mx-auto mt-2 max-w-lg text-xs text-slate-300">
            Make sure <code className="rounded bg-black/40 px-1.5 py-0.5 text-amber-300">GEMINI_API_KEY</code> is set in <code className="rounded bg-black/40 px-1.5 py-0.5 text-cyan-300">.env.local</code>, then click Try Again!
          </p>
          <button
            type="button"
            onClick={() => generateFreshLesson(missionId)}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      {/* Loaded Mission Content */}
      {!loading && lesson && (
        <>
          <LessonViewer
            cards={lesson.lessonCards}
            onFinished={() => {
              quizRef.current?.scrollIntoView({ behavior: "smooth" });
            }}
          />

          <SpaceCinema video={lesson.video} missionName={mission.name} />

          <TheoryJournal
            missionId={missionId}
            missionName={mission.name}
            philosophyPrompt={lesson.philosophyPrompt}
          />

          <div ref={quizRef}>
            <MissionQuiz
              missionId={missionId}
              missionName={mission.name}
              quiz={lesson.quiz}
              nextMission={nextMission}
            />
          </div>
        </>
      )}
    </div>
  );
}
