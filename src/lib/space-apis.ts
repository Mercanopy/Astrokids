import type { MissionMeta, NasaImage, NasaVideo, ScientificFacts } from "./types";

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
 * Fetches live scientific facts across ALL 6 levels:
 * - Planets / Sun / Moon: Solar System OpenData API first (with optional Bearer key),
 *   falling back to live NASA JPL Horizons + Wikipedia REST API.
 * - Constellations / Galaxies / Stars / Events / Matters: Wikipedia REST API + metadata context.
 */
export async function fetchScientificFacts(
  mission: MissionMeta
): Promise<ScientificFacts> {
  if (mission.solarSystemId) {
    const solarKey = process.env.SOLAR_SYSTEM_API_KEY?.trim();
    const solarUrl = `https://api.le-systeme-solaire.net/rest/bodies/${encodeURIComponent(
      mission.solarSystemId
    )}`;

    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (solarKey) {
        headers.Authorization = `Bearer ${solarKey}`;
      }

      const res = await fetch(solarUrl, {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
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
        const compositionSummary = mission.composition
          ? mission.composition
              .map((l) => `${l.name}: ${l.percentage}% (${l.material})`)
              .join("; ")
          : "";

        const rawSummary = [
          `Body: ${data.englishName || mission.englishName} (${data.bodyType || "Planet"})`,
          hasGravity ? `Surface Gravity: ${data.gravity} m/s²` : "",
          hasTemp ? `Average Temperature: ${kelvinToDisplay(data.avgTemp)}` : "",
          `Mass: ${massText}`,
          `Mean Radius: ${data.meanRadius ? `${Math.round(data.meanRadius).toLocaleString()} km` : "Unknown"}`,
          `Moons: ${moonsCount}`,
          `Discovery: ${discoveryText}`,
          data.sideralOrbit ? `Orbital Period: ${Math.round(data.sideralOrbit)} Earth days` : "",
          data.sideralRotation ? `Rotation Period: ${data.sideralRotation.toFixed(1)} hours` : "",
          compositionSummary ? `Whole-Planet Interior & Surface Composition: ${compositionSummary}` : "",
        ]
          .filter(Boolean)
          .join("\n");

        return {
          source: "Solar System OpenData API",
          name: data.englishName || mission.englishName,
          gravity: hasGravity ? `${data.gravity} m/s²` : "See cards",
          temperature: hasTemp ? kelvinToDisplay(data.avgTemp) : "See cards",
          moonsCount,
          mass: massText,
          radius: data.meanRadius
            ? `${Math.round(data.meanRadius).toLocaleString()} km`
            : "See cards",
          discovery: discoveryText,
          rawSummary,
        };
      }
    } catch {
      // Fall through to JPL + Wikipedia
    }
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
  const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    mission.wikiTitle
  )}`;
  const jplUrl = mission.jplCommand
    ? `https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND=${encodeURIComponent(
        mission.jplCommand
      )}&OBJ_DATA=YES&MAKE_EPHEM=NO`
    : null;

  const [jplRes, wikiRes] = await Promise.allSettled([
    jplUrl
      ? fetch(jplUrl, { signal: AbortSignal.timeout(8000) }).then((r) =>
          r.ok ? r.json() : null
        )
      : Promise.resolve(null),
    fetch(wikiUrl, {
      headers: {
        "User-Agent": "CosmicThinkersKidsApp/1.0 (Educational Space App)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(7000),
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

  const compositionSummary = mission.composition
    ? `Whole-Planet Interior & Surface Composition: ${mission.composition
        .map((l) => `${l.name}: ${l.percentage}% (${l.material})`)
        .join("; ")}`
    : "";

  // Non-planet topics (constellations, galaxies, stars, events, matters)
  if (!mission.jplCommand) {
    const contextLines = [
      `Topic: ${mission.name} (${mission.category.toUpperCase()} — Level ${mission.level})`,
      mission.constellationSeason ? `Best Viewing Season: ${mission.constellationSeason}` : "",
      mission.brightestStar ? `Brightest Star: ${mission.brightestStar}` : "",
      mission.starTier ? `Star Class: ${mission.starTier}` : "",
      mission.sizeVsSun ? `Size vs Sun: ${mission.sizeVsSun}` : "",
      mission.distanceLy ? `Distance from Earth: ${mission.distanceLy}` : "",
      mission.constellationName ? `Home Constellation: ${mission.constellationName}` : "",
      wikiExtract ? `Live Scientific Summary (Wikipedia): ${wikiExtract}` : `Overview: ${mission.tagline}`,
    ].filter(Boolean);

    return {
      source: wikiExtract ? "Wikipedia Live Astronomy Data" : "Cosmic Curriculum",
      name: mission.name,
      gravity: mission.quickTag || mission.constellationSeason || "Cosmic Wonder",
      temperature: mission.brightestStar || mission.sizeVsSun || "Deep Space",
      moonsCount: mission.distanceLy || mission.category.toUpperCase(),
      mass: mission.starTier
        ? mission.starTier.replace("-", " ")
        : mission.quickTag || "See cards",
      radius: mission.sizeVsSun || mission.constellationName || "See cards",
      discovery: "Studied by NASA & astronomers worldwide",
      rawSummary: contextLines.join("\n\n"),
    };
  }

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
    : "See cards";

  const radiusRaw = extractJplField(jplText, [
    /Vol\.\s*Mean\s*Radius[^=]*=\s*([0-9.]+\s*(?:km|\+-[0-9.]+))/i,
    /Mean\s*radius[^=]*=\s*([0-9.]+\s*km)/i,
    /Radius\s*\(km\)\s*=\s*([0-9.]+)/i,
  ]);
  const radius = radiusRaw
    ? radiusRaw.includes("km")
      ? radiusRaw
      : `${radiusRaw} km`
    : "See cards";

  const tempRaw = extractJplField(jplText, [
    /Mean\s*Temperature[^=]*=\s*([0-9.-]+\s*K)/i,
    /Effective\s*temp[^=]*=\s*([0-9.-]+\s*K)/i,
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
    : "See cards";

  const rawSummary = [
    `Source: NASA JPL Horizons API & Wikipedia Scientific Summary`,
    `Target: ${mission.englishName}`,
    compositionSummary,
    wikiExtract ? `Overview: ${wikiExtract}` : "",
    jplText ? `NASA JPL Physical Data Sheet:\n${jplText.slice(0, 1600)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    source: jplText ? "NASA JPL Horizons + Wikipedia" : "Wikipedia Live Data",
    name: mission.englishName,
    gravity: gravityRaw || "See cards",
    temperature: tempRaw || "See cards",
    moonsCount,
    mass,
    radius,
    discovery: "Studied closely by NASA spacecraft & telescopes",
    rawSummary,
  };
}

/**
 * Fetches 3 real NASA photos for the topic so every mission is visually rich!
 */
export async function fetchNasaImages(mission: MissionMeta): Promise<NasaImage[]> {
  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
      mission.nasaQuery
    )}&media_type=image&page_size=6`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      collection?: { items?: NasaSearchItem[] };
    };
    const imgs: NasaImage[] = [];
    for (const item of data.collection?.items ?? []) {
      const href = item.links?.find((l) => l.render === "image" || l.rel === "preview")?.href;
      const meta = item.data?.[0];
      if (!href || !meta?.title) continue;
      imgs.push({
        title: meta.title,
        url: safeEncodeAssetUrl(href),
        description: (meta.description || "").slice(0, 180),
      });
      if (imgs.length >= 3) break;
    }
    return imgs;
  } catch {
    return [];
  }
}

/**
 * Fetches a real NASA video and extracts a direct HTTPS .mp4 asset URL
 * from the NASA Image and Video Library API (parallel manifest checks).
 */
export async function fetchNasaVideo(mission: MissionMeta): Promise<NasaVideo> {
  const queries = [
    mission.nasaQuery,
    mission.englishName,
    mission.category === "constellation"
      ? "night sky constellations stars"
      : mission.category === "star"
      ? "star lifecycle supernova hubble"
      : mission.category === "galaxy"
      ? "galaxy spiral hubble jwst"
      : mission.category === "event"
      ? "supernova eclipse black hole nasa"
      : mission.category === "matter"
      ? "nebula dark matter space nasa"
      : "solar system planets nasa",
  ];

  for (const q of queries) {
    try {
      const searchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
        q
      )}&media_type=video&page_size=6`;

      const searchRes = await fetch(searchUrl, {
        signal: AbortSignal.timeout(7000),
      });
      if (!searchRes.ok) continue;

      const searchJson = (await searchRes.json()) as {
        collection?: { items?: NasaSearchItem[] };
      };
      const candidates = (searchJson.collection?.items ?? [])
        .filter((item) => Boolean(item.href && item.data?.[0]?.nasa_id))
        .slice(0, 4);

      const resolved = await Promise.allSettled(
        candidates.map(async (item): Promise<NasaVideo | null> => {
          const meta = item.data![0]!;
          const assetsRes = await fetch(toHttps(item.href!), {
            signal: AbortSignal.timeout(5500),
          });
          if (!assetsRes.ok) return null;

          const assets = (await assetsRes.json()) as string[];
          if (!Array.isArray(assets)) return null;

          const mp4s = assets.filter(
            (u) => typeof u === "string" && u.toLowerCase().endsWith(".mp4")
          );
          if (mp4s.length === 0) return null;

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

      for (const r of resolved) {
        if (r.status === "fulfilled" && r.value) return r.value;
      }
    } catch {
      continue;
    }
  }

  throw new Error(`No downloadable NASA MP4 video found for ${mission.name}.`);
}
