"use client";

import { Download, ExternalLink, Film } from "lucide-react";
import type { NasaVideo } from "@/lib/types";

interface SpaceCinemaProps {
  video: NasaVideo;
  missionName: string;
}

export function SpaceCinema({ video, missionName }: SpaceCinemaProps) {
  const safeSlug = missionName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const downloadHref = `/api/download-video?url=${encodeURIComponent(
    video.mp4Url
  )}&filename=cosmic-thinkers-${safeSlug}.mp4`;

  return (
    <section className="rounded-3xl border border-cyan-400/30 bg-[#10183a]/90 p-5 shadow-2xl sm:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
            <Film className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Space Cinema
            </h2>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Official NASA Video Footage
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
          NASA ID: {video.nasaId}
        </span>
      </div>

      <h3 className="font-display text-lg font-bold text-cyan-200 sm:text-xl">
        {video.title}
      </h3>
      {video.description && (
        <p className="mt-1 text-sm text-slate-300">{video.description}</p>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-xl">
        <video
          controls
          preload="metadata"
          poster={video.posterUrl ?? undefined}
          src={video.mp4Url}
          className="aspect-video w-full bg-black"
        >
          Your browser does not support embedded MP4 videos.
        </video>
      </div>

      {/* Prominent Download Button right underneath the player */}
      <div className="mt-5 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <a
          href={downloadHref}
          download={`cosmic-thinkers-${safeSlug}.mp4`}
          className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-cyan-400/25 transition hover:scale-[1.01] hover:from-cyan-300 hover:to-blue-300"
        >
          <Download className="h-5 w-5" strokeWidth={2.5} />
          Download Video (MP4)
        </a>
        <a
          href={video.mp4Url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-sm font-bold text-slate-200 transition hover:bg-white/20"
        >
          <ExternalLink className="h-4 w-4" />
          Open Direct MP4
        </a>
      </div>
      <p className="mt-2.5 text-center text-xs text-slate-400 sm:text-left">
        Tip: Download once and watch your real NASA space video anytime offline!
      </p>
    </section>
  );
}
