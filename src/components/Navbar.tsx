"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Compass, FlaskConical, Rocket, Sparkles, Star } from "lucide-react";
import { getTotalStars, loadState } from "@/lib/storage";

export function Navbar() {
  const pathname = usePathname();
  const [stars, setStars] = useState({ earned: 0, max: 32, missionsCompleted: 0 });

  useEffect(() => {
    const sync = () => {
      const state = loadState();
      setStars(getTotalStars(state));
    };
    sync();
    window.addEventListener("cosmic-storage-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cosmic-storage-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isMapActive = pathname === "/" || pathname.startsWith("/class/");
  const isLabActive = pathname.startsWith("/game");
  const isStudioActive = pathname.startsWith("/constellations");
  const isMedalsActive = pathname.startsWith("/medals");

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b112c]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-cyan-400 text-slate-950 shadow-lg shadow-amber-400/25 transition-transform group-hover:rotate-6 group-hover:scale-105 sm:h-11 sm:w-11">
            <Rocket className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-lg font-bold tracking-wide text-white sm:text-2xl">
              Cosmic <span className="text-amber-300">Thinkers</span>
            </span>
            <span className="hidden text-[10px] font-bold uppercase tracking-widest text-cyan-300/90 sm:block">
              6-Level Space Academy
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/"
            className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
              isMapActive
                ? "bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/30"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <Compass className="h-4 w-4" />
            <span className="hidden sm:inline">Space Map</span>
          </Link>
          <Link
            href="/game"
            className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
              isLabActive
                ? "bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-400/30"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            <span className="hidden lg:inline">Planet Lab</span>
          </Link>
          <Link
            href="/constellations"
            className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
              isStudioActive
                ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden lg:inline">Star Studio</span>
          </Link>
          <Link
            href="/medals"
            className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-bold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
              isMedalsActive
                ? "bg-purple-400 text-slate-950 shadow-lg shadow-purple-400/30"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <Award className="h-4 w-4" />
            <span className="hidden sm:inline">Medals</span>
          </Link>

          <div
            title={`${stars.missionsCompleted} missions completed`}
            className="hidden items-center gap-1 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-extrabold text-amber-200 md:flex"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>{stars.earned}</span>
          </div>
        </div>
      </nav>
    </header>
  );
}
