"use client";

import { useEffect, useState } from "react";
import { Rocket } from "lucide-react";

const MESSAGES = [
  "🚀 Contacting NASA & preparing your space mission...",
  "🔭 Fetching real scientific planet measurements...",
  "🎬 Finding an awesome downloadable NASA video...",
  "✨ Writing your story cards & space quiz...",
];

export function MissionLoader({ missionName }: { missionName: string }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-cyan-400/30 bg-[#121a3e]/90 p-8 text-center shadow-2xl">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <div className="animate-spin-slow absolute inset-0 rounded-full border-4 border-dashed border-cyan-400/50" />
        <div
          className="absolute inset-4 rounded-full border-4 border-amber-400/40"
          style={{ animation: "spinSlow 6s linear infinite reverse" }}
        />
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-xl shadow-amber-400/40 animate-float">
          <Rocket className="h-9 w-9 -rotate-45" strokeWidth={2.5} />
        </div>
      </div>

      <h2 className="font-display mt-6 text-2xl font-bold text-white sm:text-3xl">
        Launching Mission: <span className="text-amber-300">{missionName}</span>
      </h2>
      <p className="mt-3 text-base font-bold text-cyan-200 transition-all sm:text-lg">
        {MESSAGES[msgIndex]}
      </p>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        We save every mission in your browser so next time it opens super fast!
      </p>
    </div>
  );
}
