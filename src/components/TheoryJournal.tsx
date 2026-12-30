"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  MessageSquareHeart,
  Send,
  Sparkles,
  Star,
} from "lucide-react";
import type { MissionId, TheoryEntry } from "@/lib/types";
import { addTheoryEntry, loadState } from "@/lib/storage";

interface TheoryJournalProps {
  missionId: MissionId;
  missionName: string;
  philosophyPrompt: string;
  unlockNextId?: MissionId | null;
  onReflectionSaved?: () => void;
}

export function TheoryJournal({
  missionId,
  missionName,
  philosophyPrompt,
  unlockNextId = null,
  onReflectionSaved,
}: TheoryJournalProps) {
  const [theory, setTheory] = useState("");
  const [entries, setEntries] = useState<TheoryEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const state = loadState();
    setEntries(state.theories[missionId] ?? []);
  }, [missionId]);

  const completed = entries.length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = theory.trim();
    if (cleaned.length < 10) {
      setError(
        "Share a full thought (at least 10 characters) so Captain Vega can celebrate your idea and unlock the next mission!"
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/mentor-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionName,
          philosophyPrompt,
          theory: cleaned,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        extraFact?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || "Captain Vega's radio had trouble connecting. Try again!"
        );
      }

      const entry: TheoryEntry = {
        id: `${Date.now()}`,
        theory: cleaned,
        mentorReply: data.reply,
        extraFact: data.extraFact || "",
        createdAt: new Date().toISOString(),
      };

      const updated = addTheoryEntry(missionId, entry, unlockNextId);
      setEntries(updated.theories[missionId] ?? []);
      setTheory("");
      onReflectionSaved?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send your theory right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="theory-journal"
      className={`rounded-3xl border p-5 shadow-2xl sm:p-8 ${
        completed
          ? "border-emerald-400/50 bg-gradient-to-br from-[#122d46]/95 via-[#101c3a]/95 to-[#162247]/95"
          : "border-amber-400/50 bg-gradient-to-br from-[#231f42]/95 via-[#121a3e]/95 to-[#162247]/95"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              completed
                ? "bg-emerald-400/20 text-emerald-300"
                : "bg-amber-400/20 text-amber-300"
            }`}
          >
            <MessageSquareHeart className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Philosophical Reflection Journal
            </h2>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Think deeply — there are NO wrong answers!
            </p>
          </div>
        </div>

        {completed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Reflection Complete!
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-200">
            <Lock className="h-3.5 w-3.5" />
            Required to Unlock Next Step
          </span>
        )}
      </div>

      {/* Philosophy Prompt Bubble */}
      <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-400/15 p-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-4 w-4" />
          Reflect on Today&apos;s Lesson
        </span>
        <p className="font-display mt-2 text-xl font-semibold text-white sm:text-2xl">
          {philosophyPrompt}
        </p>
      </div>

      {/* Journal Form */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <textarea
          value={theory}
          onChange={(e) => setTheory(e.target.value)}
          rows={4}
          placeholder="What did today's lesson make you wonder or imagine? Write your own theory..."
          className="w-full rounded-2xl border border-white/15 bg-slate-950/65 p-4 text-base font-semibold text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
        />

        {error && (
          <p className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2 text-sm font-bold text-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !theory.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-400/25 transition hover:scale-[1.01] hover:from-emerald-300 hover:to-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Radioing Chief Astronomer...
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              Share Reflection with Captain Vega
            </>
          )}
        </button>
      </form>

      {/* Saved Theories & Mentor Replies */}
      {entries.length > 0 && (
        <div className="mt-7 space-y-4">
          <h3 className="font-display text-lg font-bold text-cyan-200">
            Your Saved Space Reflections ({entries.length})
          </h3>
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="animate-bounce-in space-y-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4 sm:p-5"
            >
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Your Reflection
                </span>
                <p className="mt-1 text-base font-semibold text-white">
                  &ldquo;{entry.theory}&rdquo;
                </p>
              </div>
              <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">👩‍🚀</span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                    Chief Astronomer Captain Vega says:
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-100 sm:text-base">
                  {entry.mentorReply}
                </p>
                {entry.extraFact && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-400/15 p-3 text-xs font-bold text-amber-100 sm:text-sm">
                    <Star className="mt-0.5 h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                    <span>Bonus Real NASA Fact: {entry.extraFact}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
