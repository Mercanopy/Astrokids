"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageSquareHeart, Send, Sparkles, Star } from "lucide-react";
import type { MissionId, TheoryEntry } from "@/lib/types";
import { addTheoryEntry, loadState } from "@/lib/storage";

interface TheoryJournalProps {
  missionId: MissionId;
  missionName: string;
  philosophyPrompt: string;
}

export function TheoryJournal({
  missionId,
  missionName,
  philosophyPrompt,
}: TheoryJournalProps) {
  const [theory, setTheory] = useState("");
  const [entries, setEntries] = useState<TheoryEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const state = loadState();
    setEntries(state.theories[missionId] ?? []);
  }, [missionId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = theory.trim();
    if (cleaned.length < 3) {
      setError("Write at least a few words about your big space idea!");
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

      const updated = addTheoryEntry(missionId, entry);
      setEntries(updated.theories[missionId] ?? []);
      setTheory("");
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
    <section className="rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-[#122645]/95 via-[#101c3a]/95 to-[#162247]/95 p-5 shadow-2xl sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
          <MessageSquareHeart className="h-6 w-6" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            My Space Theory Journal
          </h2>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            There are NO wrong answers here!
          </p>
        </div>
      </div>

      {/* Philosophy Prompt Bubble */}
      <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-400/15 p-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-4 w-4" />
          Today&apos;s Big &ldquo;What If?&rdquo; Question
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
          placeholder="Write your wildest, coolest theory about the universe..."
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
              Share Theory with Chief Astronomer
            </>
          )}
        </button>
      </form>

      {/* Saved Theories & Mentor Replies */}
      {entries.length > 0 && (
        <div className="mt-7 space-y-4">
          <h3 className="font-display text-lg font-bold text-cyan-200">
            Your Saved Space Theories ({entries.length})
          </h3>
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="animate-bounce-in space-y-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4 sm:p-5"
            >
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Your Theory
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
                    <span>
                      Bonus Real NASA Fact: {entry.extraFact}
                    </span>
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
