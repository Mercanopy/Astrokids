import type {
  CosmicStorageState,
  GeneratedLesson,
  MissionId,
  MissionProgress,
  SavedConstellation,
  SavedGalaxy,
  SavedPlanet,
  TheoryEntry,
} from "./types";

const STORAGE_KEY = "cosmic-thinkers-v1";

export const DEFAULT_STATE: CosmicStorageState = {
  explorerName: "Junior Explorer",
  unlockedIds: ["soleil"],
  progress: {},
  lessons: {},
  theories: {},
  apodGuesses: {},
  savedPlanets: [],
  savedGalaxies: [],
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

    // Backwards-compatible migration for existing mission progress records
    const normalizedProgress: Partial<Record<MissionId, MissionProgress>> = {};
    const theories = parsed.theories ?? {};
    for (const [key, val] of Object.entries(parsed.progress ?? {})) {
      if (!val) continue;
      const total = val.totalQuestions || 4;
      const bestScore = val.bestScore ?? 0;
      const bestAccuracy =
        typeof val.bestAccuracy === "number"
          ? val.bestAccuracy
          : Math.round((bestScore / total) * 100);
      const quizPassed =
        typeof val.quizPassed === "boolean"
          ? val.quizPassed
          : Boolean(val.completed || bestAccuracy >= 50);
      const reflectionDone =
        typeof val.reflectionDone === "boolean"
          ? val.reflectionDone
          : Boolean((theories[key]?.length ?? 0) > 0);
      // Keep previously completed entries completed only if migrating pre-v2 saves
      const completed =
        typeof val.completed === "boolean" && val.reflectionDone === undefined
          ? val.completed
          : quizPassed && reflectionDone;

      normalizedProgress[key] = {
        completed,
        quizPassed,
        reflectionDone,
        bestScore,
        totalQuestions: total,
        bestAccuracy,
        lastPlayedAt: val.lastPlayedAt || new Date().toISOString(),
      };
    }

    return {
      explorerName: parsed.explorerName?.trim() || "Junior Explorer",
      unlockedIds: Array.from(unlockedSet),
      progress: normalizedProgress,
      lessons: parsed.lessons ?? {},
      theories,
      apodGuesses: parsed.apodGuesses ?? {},
      savedPlanets: parsed.savedPlanets ?? [],
      savedGalaxies: parsed.savedGalaxies ?? [],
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

export function setExplorerName(name: string): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    explorerName: name.trim().slice(0, 36) || "Junior Explorer",
  };
  saveState(next);
  return next;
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

/**
 * Records an exam attempt. A mission is only marked `completed` (unlocking
 * the next planet/level) when BOTH `quizPassed` (>= 50%) AND mandatory
 * philosophical `reflectionDone` are true!
 */
export function recordMissionScore(
  missionId: MissionId,
  score: number,
  totalQuestions: number,
  unlockNextId: MissionId | null
): CosmicStorageState {
  const current = loadState();
  const prev = current.progress[missionId];
  const accuracy =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  const quizPassedNow = accuracy >= 50;
  const reflectionDone =
    Boolean(prev?.reflectionDone) ||
    Boolean((current.theories[missionId]?.length ?? 0) > 0);
  const quizPassed = Boolean(prev?.quizPassed || quizPassedNow);
  const completed = Boolean(prev?.completed || (quizPassed && reflectionDone));

  const updatedProgress: MissionProgress = {
    completed,
    quizPassed,
    reflectionDone,
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    totalQuestions,
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
    lastPlayedAt: new Date().toISOString(),
  };

  const unlockedSet = new Set<MissionId>(current.unlockedIds);
  unlockedSet.add("soleil");
  unlockedSet.add(missionId);
  if (completed && unlockNextId) {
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

/**
 * Saves a philosophical reflection entry and marks the reflection requirement complete.
 * If the explorer already passed the quiz, this immediately completes the mission!
 */
export function addTheoryEntry(
  missionId: MissionId,
  entry: TheoryEntry,
  unlockNextId?: MissionId | null
): CosmicStorageState {
  const current = loadState();
  const existing = current.theories[missionId] ?? [];
  const prev = current.progress[missionId];
  const quizPassed = Boolean(prev?.quizPassed);
  const completed = Boolean(prev?.completed || quizPassed);

  const unlockedSet = new Set<MissionId>(current.unlockedIds);
  if (completed && unlockNextId) {
    unlockedSet.add(unlockNextId);
  }

  const next: CosmicStorageState = {
    ...current,
    unlockedIds: Array.from(unlockedSet),
    theories: {
      ...current.theories,
      [missionId]: [entry, ...existing],
    },
    progress: {
      ...current.progress,
      [missionId]: {
        completed,
        quizPassed,
        reflectionDone: true,
        bestScore: prev?.bestScore ?? 0,
        totalQuestions: prev?.totalQuestions ?? 4,
        bestAccuracy: prev?.bestAccuracy ?? 0,
        lastPlayedAt: new Date().toISOString(),
      },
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

export function addSavedGalaxy(galaxy: SavedGalaxy): CosmicStorageState {
  const current = loadState();
  const next: CosmicStorageState = {
    ...current,
    savedGalaxies: [galaxy, ...current.savedGalaxies].slice(0, 8),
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

export function getTotalStars(state: CosmicStorageState): {
  earned: number;
  max: number;
  missionsCompleted: number;
} {
  const entries = Object.values(state.progress).filter(Boolean) as MissionProgress[];
  const earned = entries.reduce((sum, p) => sum + (p.bestScore ?? 0), 0);
  const missionsCompleted = entries.filter((p) => p.completed).length;
  return { earned, max: Math.max(earned, 32), missionsCompleted };
}
