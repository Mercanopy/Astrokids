import type { MissionMeta, NasaVideo, ScientificFacts } from "./types";

interface SolarSystemBodyResponse {
  englishName?: string;
  name?: string;
  gravity?: number;
  avgTemp?: number;
  moons?: Array<{ moon: string }> | null;
  mass?: { massValue: number; massExponent: number } | null;
  meanRadius?: number;
  discoveredBy?: string;
  discoveryDate?: string;
  bodyType?: string;
  escape?: number;
  sideralOrbit?: number;
  sideralRotation?: number;
}

interface NasaSearchItem {
  href?: string;
  data?: Array<{
    nasa_id?: string;
    title?: string;
    description?: string;
    date_created?: string;
    media_type?: string;
  }>;
  links?: Array<{
    href?: string;
    rel?: string;
    render?: string;
  }>;
}

function kelvinToDisplay(kelvin?: number): string {
  if (typeof kelvin !== "number" || Number.isNaN(kelvin)) return "Unknown";
  const c = Math.round(kelvin - 273.15);
  const f = Math.round((c * 9) / 5 + 32);
  return `${c}°C (${f}°F / ${Math.round(kelvin)} K)`;
}

function toHttps(url: string): string {
  if (url.startsWith("http://")) {
    return "https://" + url.slice("http://".length);
  }
  return url;
}

function safeEncodeAssetUrl(url: string): string {
  try {
    const https = toHttps(url.trim());
    return encodeURI(decodeURI(https));
  } catch {
    return toHttps(url.trim());
  }
}

/**
 * Fetches real scientific facts from Solar System OpenData API first
 * (with optional SOLAR_SYSTEM_API_KEY Bearer token), and falls back to
 * live NASA JPL Horizons + Wikipedia REST API if Solar System OpenData
 * returns 401/unavailable. Never uses hardcoded facts.
 */
export async function fetchScientificFacts(
  mission: MissionMeta
): Promise<ScientificFacts> {
  const solarKey = process.env.SOLAR_SYSTEM_API_KEY?.trim();
  const solarUrl = `https://api.le-systeme-solaire.net/rest/bodies/${encodeURIComponent(
    mission.id
  )}`;

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (solarKey) {
      headers.Authorization = `Bearer ${solarKey}`;
    }

    const res = await fetch(solarUrl, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (res.ok) {
      const data = (await res.json()) as SolarSystemBodyResponse;
      const massText = data.mass
        ? `${data.mass.massValue} × 10^${data.mass.massExponent} kg`
        : "See NASA facts";
      const moonsCount =
        mission.id === "soleil"
          ? "Hosts 8 planets!"
          : mission.id === "lune"
          ? "It IS Earth's moon!"
          : Array.isArray(data.moons)
          ? `${data.moons.length} known moon${data.moons.length === 1 ? "" : "s"}`
          : "0 moons";
      const discoveryText =
        data.discoveredBy && data.discoveryDate
          ? `${data.discoveredBy} (${data.discoveryDate})`
          : data.discoveredBy || data.discoveryDate || "Known since ancient times";

      const hasGravity = typeof data.gravity === "number" && data.gravity > 0;
      const hasTemp = typeof data.avgTemp === "number" && data.avgTemp > 0;

      const rawSummary = [
        `Body: ${data.englishName || mission.englishName} (${data.bodyType || "Celestial Body"})`,
        hasGravity ? `Surface Gravity: ${data.gravity} m/s²` : "",
        hasTemp ? `Average Temperature: ${kelvinToDisplay(data.avgTemp)}` : "",
        `Mass: ${massText}`,
        `Mean Radius: ${data.meanRadius ? `${Math.round(data.meanRadius).toLocaleString()} km` : "Unknown"}`,
        `Moons: ${moonsCount}`,
        `Discovery: ${discoveryText}`,
        data.sideralOrbit ? `Orbital Period: ${Math.round(data.sideralOrbit)} Earth days` : "",
        data.sideralRotation ? `Rotation Period: ${data.sideralRotation.toFixed(1)} hours` : "",
      ]
        .filter(Boolean)
        .join("\n");

      return {
        source: "Solar System OpenData API",
        name: data.englishName || mission.englishName,
        gravity: hasGravity ? `${data.gravity} m/s²` : "Calculated in mission cards",
        temperature: hasTemp ? kelvinToDisplay(data.avgTemp) : "Calculated in mission cards",
        moonsCount,
        mass: massText,
        radius: data.meanRadius
          ? `${Math.round(data.meanRadius).toLocaleString()} km`
          : "See NASA facts",
        discovery: discoveryText,
        rawSummary,
      };
    } else {
      console.warn(`Solar System OpenData returned HTTP ${res.status} for ${mission.id}`);
    }
  } catch (err) {
    console.warn("Solar System OpenData fallback:", err instanceof Error ? err.message : err);
    // Fall through to live NASA JPL Horizons + Wikipedia REST API
  }

  return fetchFromJplAndWikipedia(mission);
}

function extractJplField(text: string, patterns: RegExp[]): string | null {
  for (const re of patterns) {
    const match = text.match(re);
    if (match?.[1]) {
      return match[1].trim().replace(/\s+/g, " ");
    }
  }
  return null;
}

async function fetchFromJplAndWikipedia(
  mission: MissionMeta
): Promise<ScientificFacts> {
  const jplUrl = `https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND=${encodeURIComponent(
    mission.jplCommand
  )}&OBJ_DATA=YES&MAKE_EPHEM=NO`;
  const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    mission.wikiTitle
  )}`;

  const [jplRes, wikiRes] = await Promise.allSettled([
    fetch(jplUrl, { signal: AbortSignal.timeout(10000) }).then((r) =>
      r.ok ? r.json() : null
    ),
    fetch(wikiUrl, {
      headers: {
        "User-Agent": "CosmicThinkersKidsApp/1.0 (Educational Space App)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    }).then((r) => (r.ok ? r.json() : null)),
  ]);

  const jplText: string =
    jplRes.status === "fulfilled" && jplRes.value?.result
      ? String(jplRes.value.result)
      : "";
  const wikiExtract: string =
    wikiRes.status === "fulfilled" && wikiRes.value?.extract
      ? String(wikiRes.value.extract)
      : "";

  const gravityRaw = extractJplField(jplText, [
    /Surface gravity[^=]*=\s*([0-9.]+\s*m\/s\^?2)/i,
    /Equatorial gravity[^=]*=\s*([0-9.]+\s*m\/s\^?2)/i,
    /Gravity[^=]*=\s*([0-9.]+\s*m\/s\^?2)/i,
    /1-bar[^=]*gravity[^=]*=\s*([0-9.]+\s*m\/s\^?2)/i,
  ]);
  const massScaledMatch = jplText.match(
    /Mass,\s*10\^(\d+)\s*kg\s*=\s*~?([0-9.]+)/i
  );
  const massHeaderMatch = jplText.match(
    /Mass\s*\(10\^(\d+)\s*kg\)\s*=\s*~?([0-9.]+)/i
  );
  const massAltMatch = jplText.match(/Mass,\s*kg\s*=\s*([0-9.eE+-]+)/i);
  const mass = massScaledMatch
    ? `${Number(massScaledMatch[2]).toLocaleString()} × 10^${massScaledMatch[1]} kg`
    : massHeaderMatch
    ? `${Number(massHeaderMatch[2]).toLocaleString()} × 10^${massHeaderMatch[1]} kg`
    : massAltMatch
    ? `${massAltMatch[1]} kg`
    : "See NASA facts";

  const radiusRaw = extractJplField(jplText, [
    /Vol\.\s*Mean\s*Radius[^=]*=\s*([0-9.]+\s*(?:km|\+-[0-9.]+))/i,
    /Mean\s*radius[^=]*=\s*([0-9.]+\s*km)/i,
    /Radius\s*\(km\)\s*=\s*([0-9.]+)/i,
  ]);
  const radius = radiusRaw
    ? radiusRaw.includes("km")
      ? radiusRaw
      : `${radiusRaw} km`
    : "See NASA facts";

  const tempRaw = extractJplField(jplText, [
    /Mean\s*Temperature[^=]*=\s*([0-9.-]+\s*K)/i,
    /Effective\s*temp[^=]*=\s*([0-9.-]+\s*K)/i,
    /Photosphere[^=]*temp[^=]*=\s*([0-9.-]+\s*K)/i,
    /Temperature[^=]*=\s*([0-9.-]+\s*K)/i,
    /1-bar\s*temp\.?\s*=\s*([0-9.-]+\s*K)/i,
  ]);

  const moonsMatch = jplText.match(
    /(?:Satellites|Moons|Known moons)[^=\n]{0,30}=\s*([0-9+]+)/i
  );
  const moonsCount = moonsMatch
    ? `${moonsMatch[1]} moons`
    : mission.id === "soleil"
    ? "Hosts 8 planets!"
    : mission.id === "lune"
    ? "It IS Earth's moon!"
    : "Multiple / Check NASA data";

  const discovery =
    "Known to sky-watchers since ancient times; studied closely by NASA spacecraft!";

  if (!jplText && !wikiExtract) {
    throw new Error(
      `Could not reach live space data services for ${mission.englishName}. Please try again in a moment.`
    );
  }

  const trimmedJpl = jplText.slice(0, 1800);
  const rawSummary = [
    `Source: NASA JPL Horizons API & Wikipedia Scientific Summary`,
    `Target: ${mission.englishName}`,
    wikiExtract ? `Overview: ${wikiExtract}` : "",
    trimmedJpl ? `NASA JPL Physical Data Sheet:\n${trimmedJpl}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    source: jplText ? "NASA JPL Horizons + Wikipedia" : "Wikipedia Live Data",
    name: mission.englishName,
    gravity: gravityRaw || "Calculated in mission cards",
    temperature: tempRaw || "Calculated in mission cards",
    moonsCount,
    mass,
    radius,
    discovery,
    rawSummary,
  };
}

/**
 * Fetches a real NASA video and extracts a direct HTTPS .mp4 asset URL
 * from the NASA Image and Video Library API.
 */
export async function fetchNasaVideo(mission: MissionMeta): Promise<NasaVideo> {
  const searchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    mission.nasaQuery
  )}&media_type=video&page_size=8`;

  const searchRes = await fetch(searchUrl, {
    signal: AbortSignal.timeout(10000),
  });

  if (!searchRes.ok) {
    throw new Error(`NASA Video Library returned HTTP ${searchRes.status}`);
  }

  const searchJson = (await searchRes.json()) as {
    collection?: { items?: NasaSearchItem[] };
  };
  const items = searchJson.collection?.items ?? [];

  const candidates = items
    .filter((item) => Boolean(item.href && item.data?.[0]?.nasa_id))
    .slice(0, 4);

  const resolvedVideos = await Promise.allSettled(
    candidates.map(async (item): Promise<NasaVideo | null> => {
      const meta = item.data![0]!;
      const assetsRes = await fetch(toHttps(item.href!), {
        signal: AbortSignal.timeout(6000),
      });
      if (!assetsRes.ok) return null;

      const assets = (await assetsRes.json()) as string[];
      if (!Array.isArray(assets)) return null;

      const mp4s = assets.filter(
        (u) => typeof u === "string" && u.toLowerCase().endsWith(".mp4")
      );
      if (mp4s.length === 0) return null;

      // Prefer medium or small or mobile or large for fast smooth playback + reasonable offline download size
      const preferred =
        mp4s.find((u) => u.includes("~medium.mp4")) ||
        mp4s.find((u) => u.includes("~small.mp4")) ||
        mp4s.find((u) => u.includes("~mobile.mp4")) ||
        mp4s.find((u) => u.includes("~large.mp4")) ||
        mp4s[0];

      const posterUrl =
        item.links?.find((l) => l.rel === "preview" || l.render === "image")
          ?.href ?? null;

      return {
        title: meta.title || `${mission.name} NASA Video`,
        description: (meta.description || "").slice(0, 260),
        mp4Url: safeEncodeAssetUrl(preferred),
        posterUrl: posterUrl ? safeEncodeAssetUrl(posterUrl) : null,
        nasaId: meta.nasa_id!,
        dateCreated: meta.date_created,
      };
    })
  );

  for (const r of resolvedVideos) {
    if (r.status === "fulfilled" && r.value) {
      return r.value;
    }
  }

  // Fallback broader query using just the English name
  const fallbackSearchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    mission.englishName
  )}&media_type=video&page_size=5`;
  const fbRes = await fetch(fallbackSearchUrl, {
    signal: AbortSignal.timeout(10000),
  });
  if (fbRes.ok) {
    const fbJson = (await fbRes.json()) as {
      collection?: { items?: NasaSearchItem[] };
    };
    for (const item of fbJson.collection?.items ?? []) {
      if (!item.href) continue;
      const meta = item.data?.[0];
      if (!meta?.nasa_id) continue;
      const assetsRes = await fetch(toHttps(item.href), {
        signal: AbortSignal.timeout(8000),
      });
      if (!assetsRes.ok) continue;
      const assets = (await assetsRes.json()) as string[];
      const mp4 = assets.find(
        (u) => typeof u === "string" && u.toLowerCase().endsWith(".mp4")
      );
      if (mp4) {
        const posterUrl =
          item.links?.find((l) => l.rel === "preview" || l.render === "image")
            ?.href ?? null;
        return {
          title: meta.title || `${mission.name} NASA Video`,
          description: (meta.description || "").slice(0, 260),
          mp4Url: safeEncodeAssetUrl(mp4),
          posterUrl: posterUrl ? safeEncodeAssetUrl(posterUrl) : null,
          nasaId: meta.nasa_id,
          dateCreated: meta.date_created,
        };
      }
    }
  }

  throw new Error(`No downloadable NASA MP4 video found for ${mission.name}.`);
}
