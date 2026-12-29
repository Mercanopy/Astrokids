"use client";

import type { MissionId } from "@/lib/types";

interface PlanetAvatarProps {
  id: MissionId;
  size?: "sm" | "md" | "lg";
  locked?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "w-14 h-14",
  md: "w-24 h-24 sm:w-28 sm:h-28",
  lg: "w-32 h-32 sm:w-36 sm:h-36",
};

export function PlanetAvatar({
  id,
  size = "md",
  locked = false,
  className = "",
}: PlanetAvatarProps) {
  const dim = SIZE_MAP[size];

  return (
    <div
      className={`relative flex items-center justify-center ${dim} ${
        locked ? "grayscale opacity-65" : ""
      } ${className}`}
    >
      {id === "soleil" && (
        <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="sunCore" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="85%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#EA580C" />
            </radialGradient>
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="40%" stopColor="#FBBF24" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="58" fill="url(#sunGlow)" />
          <g className={locked ? "" : "animate-spin-slow"} style={{ transformOrigin: "60px 60px" }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M60 8 L66 22 L54 22 Z"
                fill="#FCD34D"
                opacity="0.85"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </g>
          <circle cx="60" cy="60" r="36" fill="url(#sunCore)" />
          <circle cx="48" cy="48" r="5" fill="#FEF9C3" opacity="0.55" />
          <circle cx="72" cy="68" r="4" fill="#EA580C" opacity="0.4" />
        </svg>
      )}

      {id === "lune" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="moonCore" cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="55%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="44" fill="#CBD5E1" opacity="0.18" />
          <circle cx="60" cy="60" r="38" fill="url(#moonCore)" />
          <circle cx="46" cy="46" r="8" fill="#94A3B8" opacity="0.55" />
          <circle cx="44" cy="44" r="5.5" fill="#CBD5E1" opacity="0.4" />
          <circle cx="73" cy="54" r="6" fill="#94A3B8" opacity="0.5" />
          <circle cx="58" cy="76" r="9" fill="#64748B" opacity="0.42" />
          <circle cx="70" cy="78" r="3.5" fill="#94A3B8" opacity="0.6" />
          <circle cx="40" cy="67" r="4" fill="#94A3B8" opacity="0.5" />
        </svg>
      )}

      {id === "mars" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="marsCore" cx="34%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="45%" stopColor="#EA580C" />
              <stop offset="88%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#7C2D12" />
            </radialGradient>
            <clipPath id="marsClip">
              <circle cx="60" cy="60" r="38" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="44" fill="#F97316" opacity="0.2" />
          <circle cx="60" cy="60" r="38" fill="url(#marsCore)" />
          <g clipPath="url(#marsClip)">
            <ellipse cx="60" cy="24" rx="18" ry="6" fill="#FFF7ED" opacity="0.72" />
            <ellipse cx="45" cy="58" rx="18" ry="8" fill="#7C2D12" opacity="0.35" />
            <path d="M40 70 Q65 62 90 74 Q72 84 40 70 Z" fill="#7C2D12" opacity="0.38" />
            <circle cx="75" cy="46" r="6" fill="#C2410C" opacity="0.55" />
          </g>
        </svg>
      )}

      {id === "jupiter" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="jupCore" cx="34%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="55%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
            <clipPath id="jupClip">
              <circle cx="60" cy="60" r="42" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="48" fill="#F59E0B" opacity="0.18" />
          <circle cx="60" cy="60" r="42" fill="url(#jupCore)" />
          <g clipPath="url(#jupClip)">
            <rect x="14" y="30" width="92" height="8" rx="4" fill="#FDE68A" opacity="0.6" />
            <rect x="14" y="42" width="92" height="10" rx="5" fill="#B45309" opacity="0.55" />
            <rect x="14" y="57" width="92" height="8" rx="4" fill="#FEF3C7" opacity="0.55" />
            <rect x="14" y="69" width="92" height="11" rx="5" fill="#92400E" opacity="0.5" />
            <rect x="14" y="84" width="92" height="7" rx="3.5" fill="#FCD34D" opacity="0.45" />
            {/* Great Red Spot */}
            <ellipse cx="72" cy="69" rx="11" ry="6.5" fill="#DC2626" opacity="0.88" />
            <ellipse cx="72" cy="69" rx="6" ry="3.2" fill="#FB923C" opacity="0.7" />
          </g>
        </svg>
      )}

      {id === "saturne" && (
        <svg viewBox="0 0 140 120" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="satCore" cx="36%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="50%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <clipPath id="satClip">
              <circle cx="70" cy="60" r="32" />
            </clipPath>
          </defs>
          {/* Back half of rings */}
          <ellipse
            cx="70"
            cy="60"
            rx="62"
            ry="18"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="8"
            opacity="0.5"
            transform="rotate(-18 70 60)"
          />
          <ellipse
            cx="70"
            cy="60"
            rx="50"
            ry="13"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="5"
            opacity="0.6"
            transform="rotate(-18 70 60)"
          />
          <circle cx="70" cy="60" r="32" fill="url(#satCore)" />
          <g clipPath="url(#satClip)">
            <rect x="34" y="42" width="72" height="6" fill="#F59E0B" opacity="0.35" />
            <rect x="34" y="54" width="72" height="7" fill="#FEF9C3" opacity="0.4" />
            <rect x="34" y="67" width="72" height="6" fill="#B45309" opacity="0.3" />
          </g>
          {/* Front ring arc overlay */}
          <path
            d="M 10 60 A 60 17 0 0 0 130 60"
            fill="none"
            stroke="#67E8F9"
            strokeWidth="6.5"
            opacity="0.9"
            transform="rotate(-18 70 60)"
          />
          <path
            d="M 22 60 A 48 12.5 0 0 0 118 60"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="4"
            opacity="0.88"
            transform="rotate(-18 70 60)"
          />
        </svg>
      )}
    </div>
  );
}
