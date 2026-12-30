import { NextResponse } from "next/server";
import {
  getCardCountForLevel,
  getQuizCountForLevel,
  isValidMissionId,
  LEVEL_MAP,
  MISSION_MAP,
} from "@/lib/curriculum";
import {
  fetchNasaImages,
  fetchNasaVideo,
  fetchScientificFacts,
} from "@/lib/space-apis";
import {
  createInteractionWithRetry,
  extractJsonFromText,
  getGeminiClient,
} from "@/lib/gemini";
import type {
  GeneratedLesson,
  LessonCard,
  MissionMeta,
  QuizQuestion,
} from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SCHEMA_VERSION = 3;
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

function buildLessonSchema(cardCount: number, quizCount: number) {
  return {
    type: "object",
    properties: {
      title: {
        type: "string",
        description: "An exciting, playful kid-friendly mission title (4-8 words).",
      },
      cleanedFacts: {
        type: "object",
        properties: {
          gravity: { type: "string" },
          temperature: { type: "string" },
          moonsCount: { type: "string" },
          mass: { type: "string" },
          radius: { type: "string" },
        },
        required: ["gravity", "temperature", "moonsCount", "mass", "radius"],
      },
      lessonCards: {
        type: "array",
        description: `Exactly ${cardCount} story cards. Cards 1..${cardCount - 1} must have cardType='fact'. The LAST card (card ${cardCount}) MUST have cardType='myth-buster' to debunk one famous myth from movies, cartoons, or folklore.`,
        minItems: cardCount,
        maxItems: cardCount,
        items: {
          type: "object",
          properties: {
            cardType: {
              type: "string",
              enum: ["fact", "myth-buster"],
            },
            myth: {
              type: "string",
              description:
                "For the LAST card ('myth-buster') ONLY: state the popular false myth from movies/stories. Empty string for earlier cards.",
            },
            heading: { type: "string" },
            body: {
              type: "string",
              description:
                "2-3 vivid, crystal-clear sentences. On the myth-buster card, explicitly say 'That is NOT true!' and teach the real science.",
            },
            funFact: {
              type: "string",
              description: "One surprising 'Whoa!' fact grounded in real astronomy.",
            },
            laughNote: {
              type: "string",
              description:
                "One short, genuinely funny, cheeky, kid-safe joke or silly comparison that makes a 9-year-old giggle!",
            },
            emoji: { type: "string" },
          },
          required: [
            "cardType",
            "myth",
            "heading",
            "body",
            "funFact",
            "laughNote",
            "emoji",
          ],
        },
      },
      philosophyPrompt: {
        type: "string",
        description:
          "One thoughtful, deep, imaginative 'What If?' philosophical reflection question tied directly to this lesson (no right/wrong answer).",
      },
      quiz: {
        type: "array",
        description: `Exactly ${quizCount} multiple-choice questions strictly based on the ${cardCount} lesson cards (include 1 question about the busted myth!).`,
        minItems: quizCount,
        maxItems: quizCount,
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
            correctAnswer: { type: "string" },
            funExplanation: { type: "string" },
          },
          required: ["question", "options", "correctAnswer", "funExplanation"],
        },
      },
    },
    required: ["title", "cleanedFacts", "lessonCards", "philosophyPrompt", "quiz"],
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      missionId?: string;
      forceRefresh?: boolean;
    };
    const missionId = body?.missionId?.trim().toLowerCase() ?? "";
    const forceRefresh = Boolean(body?.forceRefresh);

    if (!isValidMissionId(missionId)) {
      return NextResponse.json(
        { error: `Invalid mission ID: "${missionId}".` },
        { status: 400 }
      );
    }

    const mission = MISSION_MAP[missionId];
    const cache = globalLessons.__cosmicLessonCache!;
    const inFlight = globalLessons.__cosmicLessonInFlight!;
    const cacheKey = `v${SCHEMA_VERSION}:${missionId}`;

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

    getGeminiClient();

    const task = buildMissionLesson(mission)
      .then((lesson) => {
        cache.set(cacheKey, {
          lesson,
          expiresAt: Date.now() + LESSON_CACHE_TTL_MS,
        });
        return lesson;
      })
      .finally(() => {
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
  const levelDef = LEVEL_MAP[mission.level];
  const cardCount = getCardCountForLevel(mission.level);
  const quizCount = getQuizCountForLevel(mission.level);

  const [facts, video, images] = await Promise.all([
    fetchScientificFacts(mission),
    fetchNasaVideo(mission),
    fetchNasaImages(mission),
  ]);

  const extraRules: string[] = [];
  if (mission.category === "planet" || mission.category === "bonus") {
    extraRules.push(
      "- Dedicate at least one card to the WHOLE-PLANET composition (NOT just the surface! Explain the core, mantle, crust, and atmosphere layers clearly)."
    );
  } else if (mission.category === "constellation") {
    extraRules.push(
      "- Remind explorers that astronomers officially recognize 88 constellations across the whole sky, and weave in how people imagined this shape."
    );
  } else if (mission.category === "star") {
    extraRules.push(
      `- Explain where ${mission.name} fits on the cosmic star ladder from tiny Red Dwarfs all the way to giant Hypergiants!`
    );
  } else if (mission.category === "matter") {
    extraRules.push(
      "- Make big mind-bending ideas (like invisible forces, dust, dark matter, or dark energy) crystal clear with fun everyday analogies."
    );
  }

  const rawText = await createInteractionWithRetry({
    system_instruction: [
      `You are a hilarious, brilliant children's astronomy educator for 'Cosmic Thinkers' (${levelDef.title}).`,
      `As kids reach Level ${mission.level}, their minds are sharper — match the depth gracefully while staying super clear and fun!`,
      "Rules:",
      `- Generate EXACTLY ${cardCount} lessonCards:`,
      `  - Cards 1 to ${cardCount - 1} (cardType: 'fact'): crystal-clear real science facts.`,
      `  - Card ${cardCount} (the LAST card, cardType: 'myth-buster'): debunk ONE popular myth from movies, cartoons, or folklore! Put the false belief in 'myth', and in 'body' explicitly say 'That is NOT true!' and give the real scientific truth.`,
      "- EVERY card MUST include a genuinely funny, witty, kid-safe 'laughNote' (1 playful joke or goofy analogy) AND a surprising 'funFact'.",
      ...extraRules,
      "- Ground scientific claims in the provided live API data.",
      "- Include 1 thoughtful open-ended 'What If?' philosophyPrompt (mandatory reflection to unlock the next mission!).",
      `- Generate EXACTLY ${quizCount} multiple-choice quiz questions STRICTLY based on your ${cardCount} lessonCards (include 1 testing the busted myth!).`,
      "- Ensure every quiz correctAnswer EXACTLY matches one of its 4 options.",
    ].join("\n"),
    input: [
      `Level ${mission.level}: ${levelDef.title}`,
      `Mission Topic: ${mission.name} — ${mission.subtitle}`,
      `Real Scientific Data (${facts.source}):\n${facts.rawSummary}`,
      `NASA Video Title: ${video.title}`,
      `Generate the structured JSON lesson with ${cardCount} cards and ${quizCount} quiz questions.`,
    ].join("\n\n"),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: buildLessonSchema(cardCount, quizCount),
    },
  });

  const parsed = extractJsonFromText<GeminiLessonOutput>(rawText);

  if (
    !Array.isArray(parsed.lessonCards) ||
    parsed.lessonCards.length < cardCount ||
    !Array.isArray(parsed.quiz) ||
    parsed.quiz.length < quizCount
  ) {
    throw new Error(
      "Gemini returned an incomplete lesson structure. Please try again."
    );
  }

  const normalizedCards: LessonCard[] = parsed.lessonCards
    .slice(0, cardCount)
    .map((card, idx) => ({
      ...card,
      cardType: idx === cardCount - 1 ? "myth-buster" : "fact",
      myth: idx === cardCount - 1 ? card.myth?.trim() || undefined : undefined,
      laughNote: card.laughNote?.trim() || undefined,
    }));

  const normalizedQuiz: QuizQuestion[] = parsed.quiz
    .slice(0, quizCount)
    .map((q) => {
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
      facts.gravity === "See cards" && parsed.cleanedFacts?.gravity
        ? parsed.cleanedFacts.gravity
        : facts.gravity,
    temperature:
      facts.temperature === "See cards" && parsed.cleanedFacts?.temperature
        ? parsed.cleanedFacts.temperature
        : facts.temperature,
    moonsCount:
      facts.moonsCount === "See cards" && parsed.cleanedFacts?.moonsCount
        ? parsed.cleanedFacts.moonsCount
        : facts.moonsCount,
    mass:
      facts.mass === "See cards" && parsed.cleanedFacts?.mass
        ? parsed.cleanedFacts.mass
        : facts.mass,
    radius:
      facts.radius === "See cards" && parsed.cleanedFacts?.radius
        ? parsed.cleanedFacts.radius
        : facts.radius,
  };

  return {
    missionId: mission.id,
    level: mission.level,
    title: parsed.title,
    lessonCards: normalizedCards,
    philosophyPrompt: parsed.philosophyPrompt,
    quiz: normalizedQuiz,
    facts: enrichedFacts,
    video,
    images,
    generatedAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
  };
}
