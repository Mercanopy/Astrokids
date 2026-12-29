import { GoogleGenAI } from "@google/genai";

/**
 * Using gemini-3.5-flash-lite with minimal thinking for super-fast
 * (~2-4s) structured JSON lesson generation and mentor replies.
 * Note: gemini-2.5-flash is deprecated in the current Gemini API.
 */
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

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

export function extractJsonFromText<T>(raw: string): T {
  const trimmed = raw.trim();
  // Strip optional ```json ... ``` code fences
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
