import { NextResponse } from "next/server";
import type { ApodEntry } from "@/lib/types";
import {
  FAST_GENERATION_CONFIG,
  GEMINI_MODEL,
  getGeminiClient,
} from "@/lib/gemini";

export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 30 * 60 * 1000;
const globalCache = globalThis as unknown as {
  __cosmicApodCache?: { entry: ApodEntry; expiresAt: number };
  __cosmicApodInFlight?: Promise<ApodEntry>;
};

function firstTwoSentences(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const sentences = clean.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length === 0) return clean.slice(0, 220);
  return sentences.slice(0, 2).join(" ").trim();
}

async function summarizeForKids(title: string, explanation: string): Promise<string> {
  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      generation_config: FAST_GENERATION_CONFIG,
      system_instruction:
        "You explain NASA space photos to curious kids ages 7 to 11. Reply with EXACTLY 2 short, cheerful, crystal-clear sentences. No markdown, no hashtags.",
      input: `Photo title: ${title}\nNASA explanation: ${explanation.slice(0, 1200)}`,
    });
    const text = interaction.output_text?.trim();
    if (text) return text;
  } catch {
    // Gracefully trim to 2 sentences if GEMINI_API_KEY is missing or slow
  }
  return firstTwoSentences(explanation);
}

async function fetchNasaLibraryFallback(): Promise<ApodEntry> {
  const topics = ["nebula hubble", "jwst galaxy", "jupiter aurora", "saturn rings", "earth from space"];
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86400000
  );
  const query = topics[dayOfYear % topics.length];
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    query
  )}&media_type=image&page_size=12`;

  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) {
    throw new Error("Could not reach NASA Image Library");
  }
  const data = (await res.json()) as {
    collection?: {
      items?: Array<{
        data?: Array<{
          title?: string;
          description?: string;
          date_created?: string;
          center?: string;
        }>;
        links?: Array<{ href?: string; rel?: string }>;
      }>;
    };
  };

  const validItems = (data.collection?.items ?? []).filter(
    (item) => item.links?.[0]?.href && item.data?.[0]?.title
  );
  if (validItems.length === 0) {
    throw new Error("No NASA discovery images returned");
  }

  const chosen = validItems[dayOfYear % validItems.length];
  const meta = chosen.data![0];
  const imgUrl = chosen.links![0].href!.replace(/^http:\/\//, "https://");
  const fullExplanation =
    meta.description?.trim() ||
    `A real space photograph captured by NASA (${meta.center || "NASA Space Mission"}).`;
  const summary = await summarizeForKids(meta.title!, fullExplanation);

  return {
    title: meta.title!,
    date: (meta.date_created || new Date().toISOString()).slice(0, 10),
    summary,
    fullExplanation,
    mediaType: "image",
    url: imgUrl,
    copyright: meta.center || "NASA",
    source: "NASA Image Library",
    fallbackNote:
      "NASA APOD took a quick nap, so we beamed in a live featured photo straight from NASA's Image Library!",
  };
}

async function resolveApod(): Promise<ApodEntry> {
  const apiKey =
    process.env.NASA_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_NASA_API_KEY?.trim() ||
    "DEMO_KEY";
  const apodUrl = `https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(
    apiKey
  )}`;

  try {
    // Fail fast (3.5s) if NASA APOD upstream is timing out
    const res = await fetch(apodUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });

    if (!res.ok) {
      throw new Error(`APOD returned ${res.status}`);
    }

    const apod = (await res.json()) as {
      title?: string;
      date?: string;
      explanation?: string;
      media_type?: "image" | "video";
      url?: string;
      hdurl?: string;
      copyright?: string;
    };

    if (!apod.title || !apod.url) {
      throw new Error("Incomplete APOD response");
    }

    const fullExplanation =
      apod.explanation || "Explore today's real cosmic discovery from NASA!";
    const summary = await summarizeForKids(apod.title, fullExplanation);

    return {
      title: apod.title,
      date: apod.date || new Date().toISOString().slice(0, 10),
      summary,
      fullExplanation,
      mediaType: apod.media_type === "video" ? "video" : "image",
      url: apod.url,
      hdUrl: apod.hdurl,
      copyright: apod.copyright,
      source: "NASA APOD",
    };
  } catch {
    return fetchNasaLibraryFallback();
  }
}

export async function GET() {
  const now = Date.now();
  if (globalCache.__cosmicApodCache && globalCache.__cosmicApodCache.expiresAt > now) {
    return NextResponse.json(globalCache.__cosmicApodCache.entry);
  }

  try {
    if (!globalCache.__cosmicApodInFlight) {
      globalCache.__cosmicApodInFlight = resolveApod().finally(() => {
        globalCache.__cosmicApodInFlight = undefined;
      });
    }
    const entry = await globalCache.__cosmicApodInFlight;
    globalCache.__cosmicApodCache = { entry, expiresAt: now + CACHE_TTL_MS };
    return NextResponse.json(entry);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load today's NASA space discovery.",
      },
      { status: 502 }
    );
  }
}
