import { GoogleGenAI } from "@google/genai";

/**
 * Using gemini-3.5-flash-lite with minimal thinking for super-fast
 * (~2-4s) structured JSON lesson generation and mentor replies.
 * Note: gemini-2.5-flash is deprecated in the current Gemini API.
 */
export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_FALLBACK_MODEL = "gemini-3.1-flash-lite";

export const FAST_GENERATION_CONFIG = {
  thinking_level: "minimal" as const,
};

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add your Gemini API key to .env.local and restart the dev server."
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Resilient wrapper around ai.interactions.create() that retries once
 * with a fresh client & fallback fast model if Node's HTTP client hits
 * a transient keep-alive/unusable error.
 */
export async function createInteractionWithRetry(params: {
  system_instruction: string;
  input: string;
  response_format?: {
    type: "text";
    mime_type: "application/json";
    schema: Record<string, unknown>;
  };
}): Promise<string> {
  const attempts = [
    { model: GEMINI_MODEL, generation_config: FAST_GENERATION_CONFIG },
    { model: GEMINI_FALLBACK_MODEL, generation_config: undefined },
  ];

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: attempt.model,
        ...(attempt.generation_config
          ? { generation_config: attempt.generation_config }
          : {}),
        system_instruction: params.system_instruction,
        input: params.input,
        ...(params.response_format
          ? { response_format: params.response_format }
          : {}),
      });
      const text = interaction.output_text?.trim();
      if (text) return text;
      lastErr = new Error("Gemini returned an empty response.");
    } catch (err) {
      lastErr = err;
      console.warn(
        `Gemini attempt with ${attempt.model} failed:`,
        err instanceof Error ? err.message : err
      );
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error("Failed to get a response from Gemini.");
}

export function extractJsonFromText<T>(raw: string): T {
  const trimmed = raw.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(unfenced) as T;
  } catch {
    const start = unfenced.indexOf("{");
    const end = unfenced.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(unfenced.slice(start, end + 1)) as T;
    }
    throw new Error("Could not parse structured JSON response from Gemini.");
  }
}
