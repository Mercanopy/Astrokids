"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from "lucide-react";
import type { MissionId, MissionMeta, QuizQuestion } from "@/lib/types";
import { recordMissionScore } from "@/lib/storage";

interface MissionQuizProps {
  missionId: MissionId;
  missionName: string;
  quiz: QuizQuestion[];
  nextMission: MissionMeta | null;
}

export function MissionQuiz({
  missionId,
  missionName,
  quiz,
  nextMission,
}: MissionQuizProps) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = quiz.every((_, idx) => Boolean(answers[idx]));
  const score = quiz.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctAnswer ? 1 : 0),
    0
  );
  const total = quiz.length;
  const passed = total > 0 && score / total >= 0.5;

  function handleSelect(qIdx: number, option: string) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: option }));
  }

  function handleSubmit() {
    if (!allAnswered) return;
    recordMissionScore(missionId, score, total, nextMission?.id ?? null);
    setSubmitted(true);
  }

  function handleRetry() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <section
      id="mission-quiz"
      className="rounded-3xl border border-amber-400/35 bg-[#10183a]/95 p-5 shadow-2xl sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
            <Award className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              End-of-Class Space Exam
            </h2>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Score 2 / {total} stars or higher to unlock the next world!
            </p>
          </div>
        </div>
      </div>

      {/* Results Banner when submitted */}
      {submitted && (
        <div
          className={`animate-bounce-in mb-7 rounded-3xl border p-6 text-center ${
            passed
              ? "border-emerald-400/50 bg-gradient-to-br from-emerald-500/20 via-amber-400/15 to-cyan-500/20"
              : "border-amber-400/40 bg-amber-400/10"
          }`}
        >
          <div className="flex justify-center gap-2">
            {quiz.map((_, i) => (
              <Star
                key={i}
                className={`h-10 w-10 transition-all ${
                  i < score
                    ? "scale-110 fill-amber-400 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]"
                    : "text-slate-600"
                }`}
              />
            ))}
          </div>

          <h3 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {score} / {total} Stars!
          </h3>

          {passed ? (
            <>
              <p className="mt-2 text-lg font-bold text-emerald-200">
                🎉 Woohoo! You mastered {missionName}!
              </p>
              {nextMission ? (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    href={`/class/${nextMission.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-7 py-3.5 text-base font-extrabold text-slate-950 shadow-xl shadow-amber-400/30 transition hover:scale-105"
                  >
                    <Sparkles className="h-5 w-5" />
                    Blast Off to Class {nextMission.order}: {nextMission.name}!
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-bold text-white hover:bg-white/20"
                  >
                    Back to Space Map
                  </Link>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/game"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-7 py-3.5 text-base font-extrabold text-slate-950 shadow-xl transition hover:scale-105"
                  >
                    🧪 Celebrate in Planet Builder Lab!
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-bold text-white hover:bg-white/20"
                  >
                    Back to Space Map
                  </Link>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 text-base font-bold text-amber-100">
                Great try, explorer! Check the fun explanations below and try again to unlock the next planet!
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-base font-extrabold text-slate-950 transition hover:bg-amber-300"
              >
                <RotateCcw className="h-5 w-5" />
                Try Exam Again
              </button>
            </>
          )}
        </div>
      )}

      {/* Question List */}
      <div className="space-y-6">
        {quiz.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isCorrect = picked === q.correctAnswer;

          return (
            <div
              key={q.question}
              className="rounded-2xl border border-white/10 bg-slate-950/45 p-5"
            >
              <p className="font-display text-lg font-bold text-white sm:text-xl">
                <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/20 text-sm text-cyan-300">
                  {qIdx + 1}
                </span>
                {q.question}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const selected = picked === opt;
                  const isAnswer = opt === q.correctAnswer;

                  let style =
                    "border-white/15 bg-white/5 text-slate-100 hover:border-cyan-300 hover:bg-cyan-400/10";
                  if (!submitted && selected) {
                    style =
                      "border-cyan-300 bg-cyan-400/25 text-white ring-2 ring-cyan-400/40";
                  } else if (submitted) {
                    if (isAnswer) {
                      style =
                        "border-emerald-400 bg-emerald-400/20 text-emerald-100";
                    } else if (selected && !isAnswer) {
                      style = "border-rose-400 bg-rose-500/20 text-rose-100";
                    } else {
                      style = "border-white/10 bg-white/5 text-slate-400 opacity-70";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelect(qIdx, opt)}
                      disabled={submitted}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition sm:text-base ${style}`}
                    >
                      <span>{opt}</span>
                      {submitted && isAnswer && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
                      )}
                      {submitted && selected && !isAnswer && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-300" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                    isCorrect
                      ? "bg-emerald-400/15 text-emerald-100"
                      : "bg-amber-400/15 text-amber-100"
                  }`}
                >
                  <span className="font-extrabold">
                    {isCorrect ? "Spot on! " : "Good to know! "}
                  </span>
                  {q.funExplanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-300">
            Answered: {Object.keys(answers).length} / {total}
          </p>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-8 py-4 text-base font-extrabold text-slate-950 shadow-xl shadow-amber-400/25 transition hover:scale-[1.02] hover:from-amber-300 hover:to-orange-300 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Star className="h-5 w-5 fill-slate-950" />
            Check My Answers!
          </button>
        </div>
      )}

      {submitted && !passed && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-7 py-3.5 text-base font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <RotateCcw className="h-5 w-5" />
            Try Exam Again
          </button>
        </div>
      )}
    </section>
  );
}
