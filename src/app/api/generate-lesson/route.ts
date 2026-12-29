import { NextResponse } from "next/server";
import { isValidMissionId, MISSION_MAP } from "@/lib/missions";
import { fetchNasaVideo, fetchScientificFacts } from "@/lib/space-apis";
import {
  extractJsonFromText,
  FAST_GENERATION_CONFIG,
  GEMINI_MODEL,
  getGeminiClient,
} from "@/lib/gemini";
import type { GeneratedLesson, LessonCard, MissionMeta, QuizQuestion } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const LESSON_CACHE_TTL_MS = 30 * 60 * 1000;
const globalLessons = globalThis as unknown as {
  __cosmicLessonCache?: Map<string, { lesson: GeneratedLesson; expiresAt: number }>;
  __cosmicLessonInFlight?: Map<string, Promise<GeneratedLesson>>;
};
if (!globalLessons.__cosmicLessonCache) {
  globalLessons.__cosmicLessonCache = new Map();
}
if (!globalLessons.__cosmicLessonInFlight) {
  globalLessons.__cosmicLessonInFlight = new Map();
}

interface GeminiLessonOutput {
  title: string;
  lessonCards: LessonCard[];
  philosophyPrompt: string;
  quiz: QuizQuestion[];
  cleanedFacts?: {
    gravity?: string;
    temperature?: string;
    moonsCount?: string;
    mass?: string;
    radius?: string;
  };
}

const LESSON_SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "An exciting, playful kid-friendly mission title (4-8 words).",
    },
    cleanedFacts: {
      type: "object",
      properties: {
        gravity: { type: "string", description: "Short readable gravity value, e.g. '3.7 m/s²'" },
        temperature: { type: "string", description: "Short readable temperature, e.g. '-63°C (-81°F)'" },
        moonsCount: { type: "string", description: "Short moon count, e.g. '2 moons (Phobos & Deimos)'" },
        mass: { type: "string", description: "Short readable mass comparison or scientific value" },
        radius: { type: "string", description: "Short radius in km" },
      },
      required: ["gravity", "temperature", "moonsCount", "mass", "radius"],
    },
    lessonCards: {
      type: "array",
      description:
        "Exactly 3 story cards for ages 7-11. Cards 1 and 2 must have cardType='fact'. Card 3 (the LAST card) MUST have cardType='myth-buster' to debunk one famous myth from movies, cartoons, or folklore.",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          cardType: {
            type: "string",
            enum: ["fact", "myth-buster"],
            description: "Use 'fact' for cards 1 and 2, and 'myth-buster' for card 3 (the last card).",
          },
          myth: {
            type: "string",
            description:
              "For card 3 ('myth-buster') ONLY: state the popular false myth from movies, stories, or everyday beliefs that many people mistakenly think is true (1 clear sentence). Leave empty string for cards 1 and 2.",
          },
          heading: { type: "string", description: "Short punchy card heading (3-7 words)." },
          body: {
            type: "string",
            description:
              "For cards 1-2: 2-3 warm vivid sentences explaining real facts. For card 3 ('myth-buster'): clearly state 'That is NOT true!' and explain the real scientific truth in 2-3 simple sentences.",
          },
          funFact: { type: "string", description: "One surprising 'Whoa!' fun fact grounded in real science." },
          emoji: { type: "string", description: "One single matching emoji." },
        },
        required: ["cardType", "myth", "heading", "body", "funFact", "emoji"],
      },
    },
    philosophyPrompt: {
      type: "string",
      description: "One imaginative open-ended 'What If?' philosophy question with NO right or wrong answer.",
    },
    quiz: {
      type: "array",
      description: "Exactly 4 multiple-choice questions strictly based on the 3 lesson cards.",
      minItems: 4,
      maxItems: 4,
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: {
            type: "array",
            minItems: 4,
            maxItems: 4,
            items: { type: "string" },
          },
          correctAnswer: {
            type: "string",
            description: "Must match one of the strings in options verbatim.",
          },
          funExplanation: {
            type: "string",
            description: "A cheerful 1-2 sentence explanation referencing the lesson card.",
          },
        },
        required: ["question", "options", "correctAnswer", "funExplanation"],
      },
    },
  },
  required: ["title", "cleanedFacts", "lessonCards", "philosophyPrompt", "quiz"],
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { missionId?: string; forceRefresh?: boolean };
    const missionId = body?.missionId?.trim().toLowerCase() ?? "";
    const forceRefresh = Boolean(body?.forceRefresh);

    if (!isValidMissionId(missionId)) {
      return NextResponse.json(
        { error: "Invalid mission ID. Choose soleil, lune, mars, jupiter, or saturne." },
        { status: 400 }
      );
    }

    const mission = MISSION_MAP[missionId];
    const cache = globalLessons.__cosmicLessonCache!;
    const inFlight = globalLessons.__cosmicLessonInFlight!;

    const cacheKey = `v2:${missionId}`;

    if (!forceRefresh) {
      const hit = cache.get(cacheKey);
      if (hit && hit.expiresAt > Date.now()) {
        return NextResponse.json(hit.lesson);
      }
      const existingPromise = inFlight.get(cacheKey);
      if (existingPromise) {
        const lesson = await existingPromise;
        return NextResponse.json(lesson);
      }
    }

    // Check Gemini key first so we fail fast with a clear setup message
    getGeminiClient();

    const task = buildMissionLesson(mission).then((lesson) => {
      cache.set(cacheKey, {
        lesson,
        expiresAt: Date.now() + LESSON_CACHE_TTL_MS,
      });
      return lesson;
    }).finally(() => {
      inFlight.delete(cacheKey);
    });

    inFlight.set(cacheKey, task);
    const lesson = await task;
    return NextResponse.json(lesson);
  } catch (err) {
    console.error("generate-lesson error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Something went wrong while contacting NASA and Gemini.",
      },
      { status: 500 }
    );
  }
}

async function buildMissionLesson(mission: MissionMeta): Promise<GeneratedLesson> {
  const ai = getGeminiClient();

  // Fetch real space data and real NASA video in parallel
  const [facts, video] = await Promise.all([
    fetchScientificFacts(mission),
    fetchNasaVideo(mission),
  ]);

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    generation_config: FAST_GENERATION_CONFIG,
    system_instruction: [
      "You are an enthusiastic children's astronomy educator for 'Cosmic Thinkers' (ages 7–11).",
      "Transform the REAL scientific data below into an exciting, accurate, crystal-clear space mission.",
      "Rules:",
      "- Keep language playful, vivid, and super easy for an 8-year-old to read.",
      "- Ground EVERY number and scientific claim in the provided live API data (do not invent fake stats).",
      "- Make exactly 3 lessonCards:",
      "  - Cards 1 & 2 (cardType: 'fact'): 2-3 short vivid sentences teaching real facts + 1 funFact + 1 emoji.",
      "  - Card 3 (the LAST card, cardType: 'myth-buster'): Pick ONE common, believable myth about this celestial body that kids often hear from movies, cartoons, stories, or everyday people (for example: 'the Sun burns like a giant campfire', 'the Moon has a permanently dark side', 'Mars is hot because it is red', 'Saturn's rings are solid tracks you can stand on', 'Jupiter has a solid ground to land on'). Put that false belief in 'myth'. In 'body', clearly say it is NOT true and explain the real scientific truth simply! Also include a cool 'funFact'.",
      "- Make 1 wonderful open-ended 'What If?' philosophyPrompt (no right/wrong answer).",
      "- Make exactly 4 quiz questions STRICTLY answerable from your 3 lessonCards (include 1 question about the busted myth!).",
      "- Ensure every quiz question's correctAnswer EXACTLY matches one of its 4 options.",
    ].join("\n"),
    input: [
      `Mission: Class ${mission.order} — ${mission.englishName}`,
      `Real Scientific Data (${facts.source}):`,
      facts.rawSummary,
      `NASA Video Title for context: ${video.title}`,
      `Generate the structured JSON lesson now.`,
    ].join("\n\n"),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: LESSON_SCHEMA,
    },
  });

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new Error("Gemini returned an empty response for this lesson.");
  }

  const parsed = extractJsonFromText<GeminiLessonOutput>(rawText);

  if (
    !Array.isArray(parsed.lessonCards) ||
    parsed.lessonCards.length < 3 ||
    !Array.isArray(parsed.quiz) ||
    parsed.quiz.length < 4
  ) {
    throw new Error("Gemini returned an incomplete lesson structure. Please try again.");
  }

  const normalizedQuiz: QuizQuestion[] = parsed.quiz.slice(0, 4).map((q) => {
    const options = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
    const correctAnswer = options.includes(q.correctAnswer)
      ? q.correctAnswer
      : options[0] ?? q.correctAnswer;
    return {
      question: q.question,
      options,
      correctAnswer,
      funExplanation: q.funExplanation,
    };
  });

  const enrichedFacts = {
    ...facts,
    gravity:
      facts.gravity === "Calculated in mission cards" && parsed.cleanedFacts?.gravity
        ? parsed.cleanedFacts.gravity
        : facts.gravity,
    temperature:
      facts.temperature === "Calculated in mission cards" &&
      parsed.cleanedFacts?.temperature
        ? parsed.cleanedFacts.temperature
        : facts.temperature,
    moonsCount:
      facts.moonsCount === "Multiple / Check NASA data" &&
      parsed.cleanedFacts?.moonsCount
        ? parsed.cleanedFacts.moonsCount
        : facts.moonsCount,
    mass:
      facts.mass === "See NASA facts" && parsed.cleanedFacts?.mass
        ? parsed.cleanedFacts.mass
        : facts.mass,
    radius:
      facts.radius === "See NASA facts" && parsed.cleanedFacts?.radius
        ? parsed.cleanedFacts.radius
        : facts.radius,
  };

  const normalizedCards: LessonCard[] = parsed.lessonCards
    .slice(0, 3)
    .map((card, idx) => ({
      ...card,
      cardType: idx === 2 ? "myth-buster" : "fact",
      myth: idx === 2 ? (card.myth?.trim() || undefined) : undefined,
    }));

  return {
    missionId: mission.id,
    title: parsed.title,
    lessonCards: normalizedCards,
    philosophyPrompt: parsed.philosophyPrompt,
    quiz: normalizedQuiz,
    facts: enrichedFacts,
    video,
    generatedAt: new Date().toISOString(),
  };
}
