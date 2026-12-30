"use client";

import type { MissionMeta } from "@/lib/types";
import { PlanetAvatar } from "./PlanetAvatar";

interface TopicVisualProps {
  mission: MissionMeta;
  size?: "sm" | "md" | "lg";
  locked?: boolean;
  className?: string;
}

const DIM = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
};

export function TopicVisual({
  mission,
  size = "md",
  locked = false,
  className = "",
}: TopicVisualProps) {
  if (mission.category === "planet" || mission.category === "bonus") {
    return (
      <PlanetAvatar
        id={mission.id}
        size={size}
        locked={locked}
        className={className}
      />
    );
  }

  const dim = DIM[size];
  const lockCls = locked ? "grayscale opacity-60" : "";

  if (mission.category === "constellation") {
    const stars = mission.starCoords ?? [];
    const lines = mission.starLines ?? [];
    return (
      <div
        className={`relative flex items-center justify-center rounded-2xl border border-cyan-400/25 bg-[#070d22] p-1.5 ${dim} ${lockCls} ${className}`}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {lines.map(([a, b], i) => {
            const sa = stars[a];
            const sb = stars[b];
            if (!sa || !sb) return null;
            return (
              <line
                key={i}
                x1={sa[0]}
                y1={sa[1]}
                x2={sb[0]}
                y2={sb[1]}
                stroke="#67E8F9"
                strokeWidth="2.2"
                strokeOpacity="0.7"
              />
            );
          })}
          {stars.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="5.5" fill="#22D3EE" opacity="0.28" />
              <circle cx={x} cy={y} r="2.8" fill="#FEF08A" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (mission.category === "galaxy") {
    return (
      <div
        className={`relative flex items-center justify-center ${dim} ${lockCls} ${className}`}
      >
        <svg
          viewBox="0 0 120 120"
          className={`h-full w-full ${locked ? "" : "animate-spin-slow"}`}
        >
          <defs>
            <radialGradient id={`gal-${mission.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="28%" stopColor={mission.accentHex} stopOpacity="0.9" />
              <stop offset="70%" stopColor="#6366F1" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="54" fill={`url(#gal-${mission.id})`} />
          <path
            d="M60 60 Q78 24 104 42 Q84 72 60 60 Q42 96 16 78 Q36 48 60 60"
            fill="none"
            stroke="#E0E7FF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.72"
          />
          <circle cx="60" cy="60" r="9" fill="#FEF9C3" />
        </svg>
      </div>
    );
  }

  if (mission.category === "star") {
    const tierRadius: Record<string, number> = {
      "red-dwarf": 16,
      "orange-dwarf": 21,
      "yellow-dwarf": 25,
      "white-star": 28,
      "blue-star": 32,
      giant: 36,
      supergiant: 40,
      hypergiant: 45,
    };
    const r = tierRadius[mission.starTier || "yellow-dwarf"] ?? 26;
    const color = mission.starColor || "#FDE047";
    return (
      <div
        className={`relative flex items-center justify-center ${dim} ${lockCls} ${className}`}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={`st-${mission.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r={r + 14} fill={`url(#st-${mission.id})`} opacity="0.65" />
          <circle cx="60" cy="60" r={r} fill={color} />
          <circle cx="60" cy="60" r={r * 0.55} fill="#FFFFFF" opacity="0.65" />
        </svg>
      </div>
    );
  }

  if (mission.category === "event") {
    return (
      <div
        className={`relative flex items-center justify-center rounded-full border border-white/15 bg-slate-950/80 ${dim} ${lockCls} ${className}`}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {mission.id === "evt-eclipse" && (
            <>
              <circle cx="50" cy="50" r="32" fill="#FBBF24" opacity="0.55" />
              <circle cx="50" cy="50" r="24" fill="#FDE047" />
              <circle cx="54" cy="50" r="22" fill="#020617" />
            </>
          )}
          {mission.id === "evt-black-hole" && (
            <>
              <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke="#F97316" strokeWidth="7" opacity="0.85" />
              <circle cx="50" cy="50" r="19" fill="#020617" stroke="#FDBA74" strokeWidth="2.5" />
            </>
          )}
          {mission.id !== "evt-eclipse" && mission.id !== "evt-black-hole" && (
            <>
              <circle cx="50" cy="50" r="34" fill={mission.accentHex} opacity="0.3" />
              <path
                d="M50 12 L58 38 L86 38 L63 54 L72 82 L50 65 L28 82 L37 54 L14 38 L42 38 Z"
                fill={mission.accentHex}
              />
              <circle cx="50" cy="50" r="12" fill="#FFFFFF" />
            </>
          )}
        </svg>
      </div>
    );
  }

  // matter: nebula / dust / forces / dark matter / dark energy / antimatter
  return (
    <div
      className={`relative flex items-center justify-center rounded-full border border-white/15 bg-slate-950/75 ${dim} ${lockCls} ${className}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <circle cx="38" cy="44" r="24" fill={mission.accentHex} opacity="0.55" />
        <circle cx="64" cy="56" r="22" fill="#22D3EE" opacity="0.45" />
        <circle cx="52" cy="36" r="16" fill="#A78BFA" opacity="0.5" />
        <circle cx="50" cy="50" r="8" fill="#FFFFFF" opacity="0.9" />
      </svg>
    </div>
  );
}
