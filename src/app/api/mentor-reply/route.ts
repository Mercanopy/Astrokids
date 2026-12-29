import { NextResponse } from "next/server";
import {
  extractJsonFromText,
  FAST_GENERATION_CONFIG,
  GEMINI_MODEL,
  getGeminiClient,
} from "@/lib/gemini";

export const dynamic = "force-dynamic";

interface MentorOutput {
  reply: string;
  extraFact: string;
}

const MENTOR_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "2-3 warm, joyful sentences from the Chief Astronomer celebrating the kid's imagination and NEVER saying they are wrong.",
    },
    extraFact: {
      type: "string",
      description:
        "One real, verified NASA or space science fact related to the topic to help expand the kid's idea.",
    },
  },
  required: ["reply", "extraFact"],
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      missionName?: string;
      philosophyPrompt?: string;
      theory?: string;
    };

    const missionName = body.missionName?.trim() || "Space";
    const philosophyPrompt = body.philosophyPrompt?.trim() || "";
    const theory = body.theory?.trim() || "";

    if (!theory || theory.length < 3) {
      return NextResponse.json(
        { error: "Please write a cosmic theory before sharing with the Chief Astronomer!" },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      generation_config: FAST_GENERATION_CONFIG,
      system_instruction: [
        "You are Captain Vega, the warm, playful Chief Astronomer of 'Cosmic Thinkers', mentoring kids ages 7 to 11.",
        "Golden Rules:",
        "- NEVER tell the child they are wrong, silly, or incorrect.",
        "- ALWAYS celebrate their curiosity, imagination, and big-thinking spirit.",
        "- Gently connect their idea to real wonder in the universe.",
        "- Share ONE extra true NASA/astronomy fact that helps them dream even bigger.",
        "- Keep it friendly, crisp, and exciting for a young explorer!",
      ].join("\n"),
      input: [
        `Class Topic: ${missionName}`,
        philosophyPrompt ? `What-If Question: ${philosophyPrompt}` : "",
        `Young Explorer's Theory: "${theory.slice(0, 1000)}"`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: MENTOR_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("The Chief Astronomer's radio returned static. Please try again!");
    }

    const parsed = extractJsonFromText<MentorOutput>(rawText);

    return NextResponse.json({
      reply: parsed.reply,
      extraFact: parsed.extraFact,
    });
  } catch (err) {
    console.error("mentor-reply error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not reach the Chief Astronomer right now.",
      },
      { status: 500 }
    );
  }
}
