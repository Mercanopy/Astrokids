import type { MissionId, MissionMeta } from "./types";

export const MISSIONS: MissionMeta[] = [
  {
    id: "soleil",
    order: 1,
    name: "The Sun",
    englishName: "Sun",
    subtitle: "Our Giant Cosmic Campfire",
    nasaQuery: "solar flare sun SDO",
    wikiTitle: "Sun",
    jplCommand: "10",
    tagline: "Meet the blazing star that lights up every day!",
    accentHex: "#FBBF24",
    glowClass: "shadow-[0_0_50px_rgba(251,191,36,0.55)]",
    badgeColor: "bg-amber-400/20 text-amber-300 border-amber-400/40",
    gradient: "from-yellow-200 via-amber-400 to-orange-600",
    isStar: true,
    requiresId: null,
  },
  {
    id: "lune",
    order: 2,
    name: "The Moon",
    englishName: "Moon",
    subtitle: "Earth's Nighttime Sidekick",
    nasaQuery: "moon apollo surface craters",
    wikiTitle: "Moon",
    jplCommand: "301",
    tagline: "Zoom to our dusty, cratered neighbor in the sky!",
    accentHex: "#CBD5E1",
    glowClass: "shadow-[0_0_45px_rgba(203,213,225,0.45)]",
    badgeColor: "bg-slate-300/20 text-slate-200 border-slate-300/40",
    gradient: "from-slate-100 via-slate-300 to-slate-500",
    isMoon: true,
    requiresId: "soleil",
  },
  {
    id: "mars",
    order: 3,
    name: "Mars",
    englishName: "Mars",
    subtitle: "The Rusty Red Adventure",
    nasaQuery: "mars rover perseverance",
    wikiTitle: "Mars",
    jplCommand: "499",
    tagline: "Drive with NASA rovers across red deserts and giant volcanoes!",
    accentHex: "#F97316",
    glowClass: "shadow-[0_0_45px_rgba(249,115,22,0.5)]",
    badgeColor: "bg-orange-400/20 text-orange-300 border-orange-400/40",
    gradient: "from-amber-300 via-orange-500 to-red-700",
    requiresId: "lune",
  },
  {
    id: "jupiter",
    order: 4,
    name: "Jupiter",
    englishName: "Jupiter",
    subtitle: "The Striped Storm King",
    nasaQuery: "jupiter juno great red spot",
    wikiTitle: "Jupiter",
    jplCommand: "599",
    tagline: "Dive into swirling clouds of the biggest planet of all!",
    accentHex: "#F59E0B",
    glowClass: "shadow-[0_0_50px_rgba(245,158,11,0.48)]",
    badgeColor: "bg-amber-300/20 text-amber-200 border-amber-300/40",
    gradient: "from-orange-200 via-amber-500 to-amber-800",
    requiresId: "mars",
  },
  {
    id: "saturne",
    order: 5,
    name: "Saturn",
    englishName: "Saturn",
    subtitle: "The Jewel With Icy Rings",
    nasaQuery: "saturn cassini rings",
    wikiTitle: "Saturn",
    jplCommand: "699",
    tagline: "Surf shimmering rings made of sparkling ice and rock!",
    accentHex: "#22D3EE",
    glowClass: "shadow-[0_0_50px_rgba(34,211,238,0.45)]",
    badgeColor: "bg-cyan-400/20 text-cyan-200 border-cyan-400/40",
    gradient: "from-amber-100 via-yellow-300 to-amber-600",
    hasRings: true,
    requiresId: "jupiter",
  },
];

export const MISSION_MAP: Record<MissionId, MissionMeta> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m])
) as Record<MissionId, MissionMeta>;

export function isValidMissionId(id: string): id is MissionId {
  return id in MISSION_MAP;
}

export function getNextMission(id: MissionId): MissionMeta | null {
  const idx = MISSIONS.findIndex((m) => m.id === id);
  if (idx === -1 || idx >= MISSIONS.length - 1) return null;
  return MISSIONS[idx + 1];
}

export function getPreviousMission(id: MissionId): MissionMeta | null {
  const idx = MISSIONS.findIndex((m) => m.id === id);
  if (idx <= 0) return null;
  return MISSIONS[idx - 1];
}
