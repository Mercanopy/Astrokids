export type MissionId = "soleil" | "lune" | "mars" | "jupiter" | "saturne";

export interface MissionMeta {
  id: MissionId;
  order: number;
  name: string;
  englishName: string;
  subtitle: string;
  nasaQuery: string;
  wikiTitle: string;
  jplCommand: string;
  tagline: string;
  accentHex: string;
  glowClass: string;
  badgeColor: string;
  gradient: string;
  hasRings?: boolean;
  isMoon?: boolean;
  isStar?: boolean;
  requiresId: MissionId | null;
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

export interface LessonCard {
  heading: string;
  body: string;
  funFact: string;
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
  title: string;
  lessonCards: LessonCard[];
  philosophyPrompt: string;
  quiz: QuizQuestion[];
  facts: ScientificFacts;
  video: NasaVideo;
  generatedAt: string;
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
  bestScore: number;
  totalQuestions: number;
  lastPlayedAt: string;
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
  status: string;
  temperatureC: number;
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
  unlockedIds: MissionId[];
  progress: Partial<Record<MissionId, MissionProgress>>;
  lessons: Partial<Record<MissionId, GeneratedLesson>>;
  theories: Partial<Record<MissionId, TheoryEntry[]>>;
  apodGuesses: Record<string, string>;
  savedPlanets: SavedPlanet[];
  savedConstellations: SavedConstellation[];
}
