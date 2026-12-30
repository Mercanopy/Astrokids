export type MissionCategory =
  | "planet"
  | "bonus"
  | "constellation"
  | "galaxy"
  | "star"
  | "event"
  | "matter";

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export type MissionId = string;

export interface CompositionLayer {
  name: string;
  percentage: number;
  material: string;
  color: string;
  radiusRatio: number; // 0..1 outer radius ratio for SVG cutaway
}

export type StarTier =
  | "red-dwarf"
  | "orange-dwarf"
  | "yellow-dwarf"
  | "white-star"
  | "blue-star"
  | "giant"
  | "supergiant"
  | "hypergiant";

export interface MissionMeta {
  id: MissionId;
  level: LevelId;
  order: number;
  category: MissionCategory;
  name: string;
  englishName: string;
  subtitle: string;
  nasaQuery: string;
  wikiTitle: string;
  jplCommand?: string;
  solarSystemId?: string;
  tagline: string;
  accentHex: string;
  badgeColor: string;
  gradient: string;
  funJoke?: string;
  // Progression: core missions count toward completing the level
  isCore?: boolean;
  isBonus?: boolean;
  // Planet-specific metadata
  hasRings?: boolean;
  isMoon?: boolean;
  isStarBody?: boolean;
  composition?: CompositionLayer[];
  // Constellation-specific metadata
  constellationSeason?: string;
  brightestStar?: string;
  starCoords?: Array<[number, number]>;
  starLines?: Array<[number, number]>;
  // Star-specific metadata
  starTier?: StarTier;
  starColor?: string;
  sizeVsSun?: string;
  distanceLy?: string;
  constellationName?: string;
  // Galaxy/Event/Matter quick badge
  quickTag?: string;
}

export interface LevelDefinition {
  id: LevelId;
  title: string;
  shortTitle: string;
  certificateTitle: string;
  medalName: string;
  medalEmoji: string;
  badgeColor: string;
  accentHex: string;
  gradient: string;
  description: string;
  cardCount: number;
  quizCount: number;
  requiredToComplete: number; // Number of core missions required to earn medal & unlock next level
  sequential?: boolean; // Level 1 planets unlock one-by-one in order
  introFact?: string;
}

export interface ScientificFacts {
  source: string;
  name: string;
  gravity: string;
  temperature: string;
  moonsCount: string;
  mass: string;
  radius: string;
  discovery: string;
  rawSummary: string;
}

export interface NasaVideo {
  title: string;
  description: string;
  mp4Url: string;
  posterUrl: string | null;
  nasaId: string;
  dateCreated?: string;
}

export interface NasaImage {
  title: string;
  url: string;
  description: string;
}

export interface LessonCard {
  heading: string;
  body: string;
  funFact: string;
  laughNote?: string;
  emoji: string;
  cardType?: "fact" | "myth-buster";
  myth?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  funExplanation: string;
}

export interface GeneratedLesson {
  missionId: MissionId;
  level: LevelId;
  title: string;
  lessonCards: LessonCard[];
  philosophyPrompt: string;
  quiz: QuizQuestion[];
  facts: ScientificFacts;
  video: NasaVideo;
  images: NasaImage[];
  generatedAt: string;
  schemaVersion?: number;
}

export interface TheoryEntry {
  id: string;
  theory: string;
  mentorReply: string;
  extraFact: string;
  createdAt: string;
}

export interface MissionProgress {
  completed: boolean;
  quizPassed: boolean;
  reflectionDone: boolean;
  bestScore: number;
  totalQuestions: number;
  bestAccuracy: number; // 0..100
  lastPlayedAt: string;
}

export interface LevelStatus {
  level: LevelDefinition;
  unlocked: boolean;
  completedCount: number;
  requiredCount: number;
  progressPct: number;
  completed: boolean;
  avgAccuracy: number;
  hasMedal: boolean;
  hasTrophy95: boolean; // >= 95% accuracy across completed required missions
}

export interface ApodEntry {
  title: string;
  date: string;
  summary: string;
  fullExplanation: string;
  mediaType: "image" | "video";
  url: string;
  hdUrl?: string;
  copyright?: string;
  source: "NASA APOD" | "NASA Image Library";
  fallbackNote?: string;
}

export interface SavedPlanet {
  id: string;
  name: string;
  distanceAU: number;
  atmosphere: number;
  waterLevel: number;
  planetType?: "rocky" | "gas" | "ice";
  starType?: "red-dwarf" | "yellow-dwarf" | "blue-giant";
  hasRings?: boolean;
  moons?: number;
  status: string;
  temperatureC: number;
  createdAt: string;
}

export interface SavedGalaxy {
  id: string;
  name: string;
  shape: "spiral" | "barred" | "elliptical" | "ring";
  starCountBillions: number;
  spinSpeed: number;
  colorTheme: string;
  darkMatterHalo: boolean;
  blackHoleCore: boolean;
  createdAt: string;
}

export interface ConstellationStar {
  x: number;
  y: number;
  color: string;
  size: number;
}

export interface ConstellationLine {
  from: number;
  to: number;
}

export interface SavedConstellation {
  id: string;
  name: string;
  story: string;
  stars: ConstellationStar[];
  lines: ConstellationLine[];
  previewUrl: string;
  mentorReply?: string;
  extraFact?: string;
  createdAt: string;
}

export interface CosmicStorageState {
  explorerName: string;
  unlockedIds: MissionId[];
  progress: Partial<Record<MissionId, MissionProgress>>;
  lessons: Partial<Record<MissionId, GeneratedLesson>>;
  theories: Partial<Record<MissionId, TheoryEntry[]>>;
  apodGuesses: Record<string, string>;
  savedPlanets: SavedPlanet[];
  savedGalaxies: SavedGalaxy[];
  savedConstellations: SavedConstellation[];
}
