import type {
  CosmicStorageState,
  GeneratedLesson,
  MissionId,
  MissionProgress,
  SavedConstellation,
  SavedPlanet,
  TheoryEntry,
} from "./types";

const STORAGE_KEY = "cosmic-thinkers-v1";

export const DEFAULT_STATE: CosmicStorageState = {
  unlockedIds: ["soleil"],
  progress: {},
  lessons: {},
  theories: {},
  apodGuesses: {},
  savedPlanets: [],
  savedConstellations: [],
};

export function loadState(): CosmicStorageState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CosmicStorageState>;
    const unlockedSet = new Set<MissionId>(parsed.unlockedIds ?? []);
    unlockedSet.add("soleil");
    return {
      unlockedIds: Array.from(unlockedSet),
      progress: parsed.progress ?? {},
      lessons: parsed.lessons ?? {},
      theories: parsed.theories ?? {},
      apodGuesses: parsed.apodGuesses ?? {},
      savedPlanets: parsed.savedPlanets ?? [],
      savedConstellations: parsed.savedConstellations ?? [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: CosmicStorageState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("cosmic-storage-updated"));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function cacheLesson(lesson: GeneratedLesson): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    lessons: {
      ...current.lessons,
      [lesson.missionId]: lesson,
    },
  };
  saveState(next);
  return next;
}

export function clearCachedLesson(missionId: MissionId): CosmicStorageState {
  const current = loadState();
  const nextLessons = { ...current.lessons };
  delete nextLessons[missionId];
  const next: CosmicStorageState = {
    ...current,
    lessons: nextLessons,
  };
  saveState(next);
  return next;
}

export function recordMissionScore(
  missionId: MissionId,
  score: number,
  totalQuestions: number,
  unlockNextId: MissionId | null
): CosmicStorageState {
  const current = loadState();
  const prev = current.progress[missionId];
  const passed = totalQuestions > 0 && score / totalQuestions >= 0.5;

  const updatedProgress: MissionProgress = {
    completed: Boolean(prev?.completed || passed),
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    totalQuestions,
    lastPlayedAt: new Date().toISOString(),
  };

  const unlockedSet = new Set<MissionId>(current.unlockedIds);
  unlockedSet.add("soleil");
  unlockedSet.add(missionId);
  if (passed && unlockNextId) {
    unlockedSet.add(unlockNextId);
  }

  const next: CosmicStorageState = {
    ...current,
    unlockedIds: Array.from(unlockedSet),
    progress: {
      ...current.progress,
      [missionId]: updatedProgress,
    },
  };
  saveState(next);
  return next;
}

export function addTheoryEntry(
  missionId: MissionId,
  entry: TheoryEntry
): CosmicStorageState {
  const current = loadState();
  const existing = current.theories[missionId] ?? [];
  const next: CosmicStorageState = {
    ...current,
    theories: {
      ...current.theories,
      [missionId]: [entry, ...existing],
    },
  };
  saveState(next);
  return next;
}

export function saveApodGuess(dateKey: string, guess: string): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    apodGuesses: {
      ...current.apodGuesses,
      [dateKey]: guess,
    },
  };
  saveState(next);
  return next;
}

export function addSavedPlanet(planet: SavedPlanet): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    savedPlanets: [planet, ...current.savedPlanets].slice(0, 8),
  };
  saveState(next);
  return next;
}

export function addSavedConstellation(
  entry: SavedConstellation
): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    savedConstellations: [entry, ...current.savedConstellations].slice(0, 8),
  };
  saveState(next);
  return next;
}

export function deleteSavedConstellation(id: string): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    savedConstellations: current.savedConstellations.filter((c) => c.id !== id),
  };
  saveState(next);
  return next;
}

export function getTotalStars(state: CosmicStorageState): { earned: number; max: number } {
  const earned = Object.values(state.progress).reduce(
    (sum, p) => sum + (p?.bestScore ?? 0),
    0
  );
  return { earned, max: 20 };
}
