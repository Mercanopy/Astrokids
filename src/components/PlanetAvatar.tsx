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
  md: "w-20 h-20 sm:w-24 sm:h-24",
  lg: "w-28 h-28 sm:w-32 sm:h-32",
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
        locked ? "grayscale opacity-60" : ""
      } ${className}`}
    >
      {id === "mercure" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="mercCore" cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="38" fill="url(#mercCore)" />
          <circle cx="46" cy="46" r="7" fill="#64748B" opacity="0.65" />
          <circle cx="74" cy="58" r="9" fill="#475569" opacity="0.55" />
          <circle cx="52" cy="76" r="5" fill="#64748B" opacity="0.6" />
          <circle cx="68" cy="36" r="4" fill="#64748B" opacity="0.5" />
        </svg>
      )}

      {id === "venus" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="venusCore" cx="34%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <clipPath id="venusClip">
              <circle cx="60" cy="60" r="39" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="46" fill="#FBBF24" opacity="0.2" />
          <circle cx="60" cy="60" r="39" fill="url(#venusCore)" />
          <g clipPath="url(#venusClip)">
            <path d="M12 45 Q60 32 108 48 L108 56 Q60 40 12 53 Z" fill="#FEF3C7" opacity="0.55" />
            <path d="M12 66 Q60 54 108 68 L108 78 Q60 64 12 76 Z" fill="#D97706" opacity="0.4" />
          </g>
        </svg>
      )}

      {id === "terre" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="earthCore" cx="34%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="50%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </radialGradient>
            <clipPath id="earthClip">
              <circle cx="60" cy="60" r="40" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="47" fill="#38BDF8" opacity="0.22" />
          <circle cx="60" cy="60" r="40" fill="url(#earthCore)" />
          <g clipPath="url(#earthClip)">
            <ellipse cx="42" cy="48" rx="18" ry="13" fill="#34D399" />
            <ellipse cx="52" cy="70" rx="11" ry="16" fill="#10B981" />
            <ellipse cx="80" cy="54" rx="15" ry="11" fill="#34D399" />
            <ellipse cx="60" cy="22" rx="22" ry="6" fill="#F8FAFC" opacity="0.82" />
            <path d="M22 60 Q45 53 68 62" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          </g>
        </svg>
      )}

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
          <circle cx="73" cy="54" r="6" fill="#94A3B8" opacity="0.5" />
          <circle cx="58" cy="76" r="9" fill="#64748B" opacity="0.42" />
        </svg>
      )}

      {id === "mars" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="marsCore" cx="34%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="45%" stopColor="#EA580C" />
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
            <ellipse cx="72" cy="69" rx="11" ry="6.5" fill="#DC2626" opacity="0.88" />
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
          <ellipse cx="70" cy="60" rx="62" ry="18" fill="none" stroke="#22D3EE" strokeWidth="8" opacity="0.5" transform="rotate(-18 70 60)" />
          <ellipse cx="70" cy="60" rx="50" ry="13" fill="none" stroke="#FDE68A" strokeWidth="5" opacity="0.6" transform="rotate(-18 70 60)" />
          <circle cx="70" cy="60" r="32" fill="url(#satCore)" />
          <g clipPath="url(#satClip)">
            <rect x="34" y="42" width="72" height="6" fill="#F59E0B" opacity="0.35" />
            <rect x="34" y="54" width="72" height="7" fill="#FEF9C3" opacity="0.4" />
          </g>
          <path d="M 10 60 A 60 17 0 0 0 130 60" fill="none" stroke="#67E8F9" strokeWidth="6.5" opacity="0.9" transform="rotate(-18 70 60)" />
        </svg>
      )}

      {id === "uranus" && (
        <svg viewBox="0 0 130 120" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="uraCore" cx="34%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="55%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#0E7490" />
            </radialGradient>
          </defs>
          <ellipse cx="65" cy="60" rx="14" ry="52" fill="none" stroke="#CFFAFE" strokeWidth="3.5" opacity="0.55" transform="rotate(14 65 60)" />
          <circle cx="65" cy="60" r="34" fill="url(#uraCore)" />
          <ellipse cx="58" cy="48" rx="22" ry="6" fill="#FFFFFF" opacity="0.28" transform="rotate(75 65 60)" />
        </svg>
      )}

      {id === "neptune" && (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <defs>
            <radialGradient id="nepCore" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="48%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </radialGradient>
            <clipPath id="nepClip">
              <circle cx="60" cy="60" r="39" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="46" fill="#3B82F6" opacity="0.22" />
          <circle cx="60" cy="60" r="39" fill="url(#nepCore)" />
          <g clipPath="url(#nepClip)">
            <path d="M16 44 Q60 36 104 44" stroke="#BAE6FD" strokeWidth="4" fill="none" opacity="0.55" />
            <ellipse cx="48" cy="62" rx="12" ry="7" fill="#1E3A8A" opacity="0.72" />
            <path d="M18 76 Q60 84 102 74" stroke="#7DD3FC" strokeWidth="3.5" fill="none" opacity="0.5" />
          </g>
        </svg>
      )}
    </div>
  );
}
