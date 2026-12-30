"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Cloud,
  Droplets,
  Flame,
  FlaskConical,
  Save,
  Snowflake,
  Sparkles,
  Sun,
  Thermometer,
} from "lucide-react";
import { addSavedPlanet, loadState } from "@/lib/storage";
import type { SavedPlanet } from "@/lib/types";
import { GalaxyBuilder } from "./GalaxyBuilder";

type LabMode = "planet" | "galaxy";
type PlanetType = "rocky" | "gas" | "ice";
type StarType = "red-dwarf" | "yellow-dwarf" | "blue-giant";

const STAR_SPECS: Record<StarType, { label: string; color: string; glow: string; heatFactor: number; radius: number }> = {
  "red-dwarf": { label: "Red Dwarf", color: "#FCA5A5", glow: "239,68,68", heatFactor: 0.62, radius: 34 },
  "yellow-dwarf": { label: "Sun (Yellow)", color: "#FEF08A", glow: "251,191,36", heatFactor: 1.0, radius: 48 },
  "blue-giant": { label: "Blue Giant", color: "#BAE6FD", glow: "56,189,248", heatFactor: 1.65, radius: 62 },
};

function getCompositionBars(type: PlanetType, waterLevel: number) {
  if (type === "gas") {
    return [
      { label: "Rock/Ice Core", pct: 8, color: "#64748B" },
      { label: "Metallic Hydrogen", pct: 64, color: "#38BDF8" },
      { label: "Stormy Gas Sky", pct: 28, color: "#F59E0B" },
    ];
  }
  if (type === "ice") {
    return [
      { label: "Rocky Core", pct: 16, color: "#475569" },
      { label: "Slushy Ice Mantle", pct: 64, color: "#0284C7" },
      { label: "Methane Sky", pct: 20, color: "#67E8F9" },
    ];
  }
  const oceanSlice = Math.min(18, Math.round(waterLevel * 0.16));
  return [
    { label: "Iron Core", pct: 32, color: "#F59E0B" },
    { label: "Rocky Mantle", pct: 62 - oceanSlice, color: "#EA580C" },
    { label: "Crust, Air & Oceans", pct: 6 + oceanSlice, color: "#34D399" },
  ];
}

function simulatePlanet(
  distanceAU: number,
  atmosphere: number,
  waterLevel: number,
  planetType: PlanetType,
  starType: StarType
) {
  const star = STAR_SPECS[starType];
  const baseTempC = (285 * star.heatFactor) / Math.sqrt(Math.max(0.25, distanceAU)) - 273;
  const greenhouseBoost = Math.pow(atmosphere / 50, 1.3) * 32;
  const albedoCooling = (waterLevel < 15 ? 4 : waterLevel > 85 ? 6 : 0) + (baseTempC < -20 ? 18 : 0);
  const temperatureC = Math.round(baseTempC + greenhouseBoost - albedoCooling);

  if (planetType === "gas") {
    return {
      label: "Swirling Gas Giant",
      badge: "Like Jupiter & Saturn!",
      emoji: "🪐",
      description: "No solid ground to stand on — just colossal storm bands over a liquid metallic hydrogen ocean!",
      tip: "Add icy rings and orbiting moons to build your own mini solar system!",
      temperatureC,
      colorClass: "border-amber-400/50 bg-amber-500/15 text-amber-100",
      kind: "gas" as const,
    };
  }

  if (planetType === "ice") {
    return {
      label: "Methane Ice Giant",
      badge: "Like Uranus & Neptune!",
      emoji: "💠",
      description: "Cool cyan clouds over a deep, slushy mantle of water, ammonia, and methane ices!",
      tip: "Slide Star Distance closer to see how its outer cloud bands warm up!",
      temperatureC,
      colorClass: "border-cyan-400/50 bg-cyan-500/15 text-cyan-100",
      kind: "ice" as const,
    };
  }

  if (temperatureC < -12) {
    return {
      label: "Frozen Ice World",
      badge: "Too Cold!",
      emoji: "🧊",
      description: "Locked in shimmering glaciers and frozen seas! Even space penguins need scarves.",
      tip: "Move closer to the star, pick a brighter star, or thicken the atmosphere!",
      temperatureC,
      colorClass: "border-cyan-400/50 bg-cyan-400/15 text-cyan-100",
      kind: "frozen" as const,
    };
  }

  if (temperatureC > 65) {
    return {
      label: "Boiling Lava World",
      badge: "Too Hot!",
      emoji: "🌋",
      description: "Glowing magma cracks light up the surface while oceans boil into thick steam!",
      tip: "Slide farther from the star or pick a cooler Red Dwarf!",
      temperatureC,
      colorClass: "border-orange-400/50 bg-orange-500/20 text-orange-100",
      kind: "boiling" as const,
    };
  }

  if (atmosphere < 18) {
    return {
      label: "Airless Dusty Rock",
      badge: "Needs Air!",
      emoji: "🪨",
      description: "Almost cozy, yet without a breathable atmosphere shield life can't thrive.",
      tip: "Boost Atmosphere Thickness to 40%–70%!",
      temperatureC,
      colorClass: "border-slate-400/50 bg-slate-500/20 text-slate-100",
      kind: "barren" as const,
    };
  }

  if (waterLevel < 20) {
    return {
      label: "Sunny Desert World",
      badge: "Needs Water!",
      emoji: "🏜️",
      description: "Golden dunes and canyons sweep across your planet! Add water to spark life.",
      tip: "Raise Water Level between 35% and 80%!",
      temperatureC,
      colorClass: "border-amber-400/50 bg-amber-500/20 text-amber-100",
      kind: "desert" as const,
    };
  }

  if (waterLevel > 88) {
    return {
      label: "Giant Ocean World",
      badge: "Splashy Life!",
      emoji: "🌊",
      description: "Endless sapphire seas wrap the globe — swimming alien creatures love it here!",
      tip: "Dial Water Level slightly lower to grow green continents too!",
      temperatureC,
      colorClass: "border-blue-400/50 bg-blue-500/20 text-blue-100",
      kind: "ocean" as const,
    };
  }

  return {
    label: "Habitable Alien Paradise!",
    badge: "Goldilocks Zone! ✨",
    emoji: "👾",
    description: "Cozy warmth, sparkling oceans, fluffy clouds, and a breathable sky! Friendly aliens are throwing a party!",
    tip: "Try changing the Host Star Type to Red Dwarf or Blue Giant to see where the Goldilocks Zone moves!",
    temperatureC,
    colorClass: "border-emerald-400/60 bg-emerald-500/20 text-emerald-100",
    kind: "habitable" as const,
  };
}

export function PlanetBuilderLab() {
  const [labMode, setLabMode] = useState<LabMode>("planet");

  const [distanceAU, setDistanceAU] = useState(1.0);
  const [atmosphere, setAtmosphere] = useState(55);
  const [waterLevel, setWaterLevel] = useState(65);
  const [planetType, setPlanetType] = useState<PlanetType>("rocky");
  const [starType, setStarType] = useState<StarType>("yellow-dwarf");
  const [hasRings, setHasRings] = useState(false);
  const [moons, setMoons] = useState(1);
  const [planetName, setPlanetName] = useState("Zorgon Nova");
  const [savedPlanets, setSavedPlanets] = useState<SavedPlanet[]>([]);
  const [justSaved, setJustSaved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outcome = useMemo(
    () => simulatePlanet(distanceAU, atmosphere, waterLevel, planetType, starType),
    [distanceAU, atmosphere, waterLevel, planetType, starType]
  );
  const compBars = useMemo(
    () => getCompositionBars(planetType, waterLevel),
    [planetType, waterLevel]
  );

  useEffect(() => {
    setSavedPlanets(loadState().savedPlanets);
  }, []);

  useEffect(() => {
    if (labMode !== "planet") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const stars = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: (i % 3) * 0.8 + 0.7,
      phase: i * 0.7,
    }));

    function draw(time: number) {
      if (!canvas || !ctx) return;
      const t = time * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      const star = STAR_SPECS[starType];

      const bg = ctx.createRadialGradient(w * 0.14, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.9);
      bg.addColorStop(0, outcome.kind === "boiling" ? "#3b170f" : "#15234b");
      bg.addColorStop(1, "#060918");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const alpha = 0.45 + 0.45 * Math.sin(t * 2 + s.phase);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Host Star (changes by Star Type from Level 3!)
      const starX = 64;
      const starY = h / 2;
      const glowR = 110 + star.radius * 1.4;
      const sg = ctx.createRadialGradient(starX, starY, 10, starX, starY, glowR);
      sg.addColorStop(0, star.color);
      sg.addColorStop(0.4, `rgba(${star.glow},0.42)`);
      sg.addColorStop(1, `rgba(${star.glow},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(starX, starY, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(starX, starY, star.radius, 0, Math.PI * 2);
      ctx.fill();

      // Planet position
      const minX = 215;
      const maxX = w - 135;
      const px = minX + ((distanceAU - 0.3) / 2.2) * (maxX - minX);
      const py = h / 2 + Math.sin(t * 1.4) * 6;
      const radius = planetType === "gas" ? 86 : planetType === "ice" ? 78 : 74;

      // Dashed orbit guide
      ctx.save();
      ctx.strokeStyle = "rgba(148,163,184,0.25)";
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(minX, h / 2);
      ctx.lineTo(maxX, h / 2);
      ctx.stroke();
      ctx.restore();

      // Back rings
      if (hasRings) {
        ctx.save();
        ctx.strokeStyle = planetType === "ice" ? "rgba(165,243,252,0.55)" : "rgba(253,230,138,0.55)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(px, py, radius + 48, 22, -0.22, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Atmosphere glow
      if (atmosphere > 4) {
        const haloR = radius + 12 + (atmosphere / 100) * 32;
        const halo = ctx.createRadialGradient(px, py, radius * 0.85, px, py, haloR);
        const col =
          outcome.kind === "boiling"
            ? "249,115,22"
            : outcome.kind === "habitable"
            ? "52,211,153"
            : outcome.kind === "gas"
            ? "251,191,36"
            : "103,232,249";
        halo.addColorStop(0, `rgba(${col},${0.2 + (atmosphere / 100) * 0.45})`);
        halo.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planet surface clipped
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.clip();

      const pg = ctx.createRadialGradient(px - 28, py - 24, 12, px, py, radius * 1.15);
      if (outcome.kind === "gas") {
        pg.addColorStop(0, "#FEF3C7");
        pg.addColorStop(0.55, "#D97706");
        pg.addColorStop(1, "#78350F");
      } else if (outcome.kind === "ice") {
        pg.addColorStop(0, "#ECFEFF");
        pg.addColorStop(0.55, "#22D3EE");
        pg.addColorStop(1, "#1E3A8A");
      } else if (outcome.kind === "frozen") {
        pg.addColorStop(0, "#E0F2FE");
        pg.addColorStop(0.55, "#67E8F9");
        pg.addColorStop(1, "#1D4ED8");
      } else if (outcome.kind === "boiling") {
        pg.addColorStop(0, "#FEF08A");
        pg.addColorStop(0.45, "#EA580C");
        pg.addColorStop(1, "#450A0A");
      } else if (outcome.kind === "desert") {
        pg.addColorStop(0, "#FDE68A");
        pg.addColorStop(0.55, "#D97706");
        pg.addColorStop(1, "#78350F");
      } else if (outcome.kind === "ocean") {
        pg.addColorStop(0, "#38BDF8");
        pg.addColorStop(0.6, "#0284C7");
        pg.addColorStop(1, "#1E3A8A");
      } else if (outcome.kind === "barren") {
        pg.addColorStop(0, "#CBD5E1");
        pg.addColorStop(0.6, "#64748B");
        pg.addColorStop(1, "#334155");
      } else {
        pg.addColorStop(0, "#38BDF8");
        pg.addColorStop(0.65, "#0369A1");
        pg.addColorStop(1, "#0F172A");
      }
      ctx.fillStyle = pg;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);

      // Bands / continents
      if (outcome.kind === "gas" || outcome.kind === "ice") {
        const bandColors =
          outcome.kind === "gas"
            ? ["#FDE68A88", "#92400E88", "#FEF3C777"]
            : ["#CFFAFE66", "#0284C788", "#A5F3FC66"];
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = bandColors[i % bandColors.length];
          ctx.fillRect(px - radius, py - radius + 18 + i * 28, radius * 2, 13);
        }
        if (outcome.kind === "gas") {
          ctx.fillStyle = "#DC2626CC";
          ctx.beginPath();
          ctx.ellipse(px + 22, py + 16, 16, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (outcome.kind === "habitable" || outcome.kind === "ocean") {
        const spin = (t * 16) % (radius * 2.8);
        const landScale = Math.max(0.25, 1.15 - waterLevel / 100);
        ctx.fillStyle = "#34D399";
        for (let i = -1; i <= 1; i++) {
          const lx = px - radius + spin + i * (radius * 1.3);
          ctx.beginPath();
          ctx.ellipse(lx, py - 10, 28 * landScale, 18 * landScale, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (outcome.kind === "boiling") {
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          const oy = py - 32 + i * 28;
          ctx.beginPath();
          ctx.moveTo(px - 68, oy);
          ctx.quadraticCurveTo(px, oy + 12 * Math.sin(t * 2 + i), px + 68, oy - 6);
          ctx.stroke();
        }
      }

      // Day/night shading
      const shade = ctx.createRadialGradient(px - radius * 0.65, py - 12, 16, px + radius * 0.25, py, radius * 1.15);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(0.7, "rgba(2,6,23,0.12)");
      shade.addColorStop(1, "rgba(2,6,23,0.72)");
      ctx.fillStyle = shade;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
      ctx.restore();

      // Front rings
      if (hasRings) {
        ctx.save();
        ctx.strokeStyle = planetType === "ice" ? "rgba(165,243,252,0.9)" : "rgba(253,230,138,0.9)";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.ellipse(px, py, radius + 48, 22, -0.22, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // Orbiting Moons!
      for (let m = 0; m < moons; m++) {
        const ang = t * (0.9 + m * 0.35) + m * ((Math.PI * 2) / Math.max(1, moons));
        const mx = px + Math.cos(ang) * (radius + 26 + m * 14);
        const my = py + Math.sin(ang) * (24 + m * 9);
        ctx.fillStyle = m % 2 === 0 ? "#E2E8F0" : "#CBD5E1";
        ctx.beginPath();
        ctx.arc(mx, my, 6.5 - (m % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = "700 15px Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#F8FAFC";
      ctx.fillText(planetName.trim() || "My Planet", px, py + radius + 36);

      animId = window.requestAnimationFrame(draw);
    }

    animId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animId);
  }, [labMode, distanceAU, atmosphere, waterLevel, planetType, starType, hasRings, moons, outcome.kind, planetName]);

  function handleSavePlanet() {
    const entry: SavedPlanet = {
      id: `${Date.now()}`,
      name: planetName.trim() || "Mystery World",
      distanceAU,
      atmosphere,
      waterLevel,
      planetType,
      starType,
      hasRings,
      moons,
      status: outcome.label,
      temperatureC: outcome.temperatureC,
      createdAt: new Date().toISOString(),
    };
    setSavedPlanets(addSavedPlanet(entry).savedPlanets);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  }

  const temperatureF = Math.round((outcome.temperatureC * 9) / 5 + 32);

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
            <FlaskConical className="h-3.5 w-3.5" />
            All-in-One Cosmic Sandbox
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            {labMode === "planet" ? (
              <>Planet <span className="text-emerald-300">Builder Lab</span></>
            ) : (
              <>Galaxy <span className="text-purple-300">Builder Lab</span></>
            )}
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-300">
            Use everything you learned from all 6 levels: star types, planet interiors, rings, moons, dark matter halos, and central black holes!
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex gap-2 rounded-2xl border border-white/15 bg-[#10183a]/90 p-1.5">
          <button
            type="button"
            onClick={() => setLabMode("planet")}
            className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
              labMode === "planet"
                ? "bg-emerald-400 text-slate-950 shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            🪐 Planet Lab
          </button>
          <button
            type="button"
            onClick={() => setLabMode("galaxy")}
            className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
              labMode === "galaxy"
                ? "bg-purple-400 text-slate-950 shadow-lg"
                : "text-slate-200 hover:bg-white/10"
            }`}
          >
            🌌 Galaxy Lab
          </button>
        </div>
      </header>

      {labMode === "galaxy" ? (
        <GalaxyBuilder />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-cyan-400/30 bg-[#080d20] shadow-2xl">
                <canvas ref={canvasRef} width={680} height={380} className="h-auto w-full" />
                <div className={`border-t p-5 ${outcome.colorClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{outcome.emoji}</span>
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider opacity-85">
                          {outcome.badge}
                        </span>
                        <h2 className="font-display text-2xl font-bold text-white">
                          {outcome.label}
                        </h2>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl bg-slate-950/60 px-4 py-2 font-extrabold text-white">
                      <Thermometer className="h-4 w-4 text-amber-300" />
                      <span>
                        {outcome.temperatureC}°C ({temperatureF}°F)
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{outcome.description}</p>
                  <p className="mt-1.5 text-xs font-bold opacity-90">💡 {outcome.tip}</p>
                </div>
              </div>

              {/* Live Whole-Planet Composition Bar */}
              <div className="rounded-3xl border border-white/10 bg-[#10183a]/90 p-5">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Whole-Planet Composition (Core → Sky)
                </p>
                <div className="flex h-6 w-full overflow-hidden rounded-full border border-white/15 bg-slate-950/60">
                  {compBars.map((b) => (
                    <div
                      key={b.label}
                      style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                      title={`${b.label}: ${b.pct}%`}
                      className="h-full transition-all"
                    />
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-slate-200">
                  {compBars.map((b) => (
                    <span key={b.label} className="inline-flex items-center gap-1.5">
                      <span style={{ backgroundColor: b.color }} className="h-3 w-3 rounded-full" />
                      {b.label} (~{b.pct}%)
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sliders & Advanced Controls */}
            <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/15 bg-[#11193b]/95 p-6 shadow-2xl lg:col-span-5">
              <div className="space-y-4">
                <div>
                  <label htmlFor="planet-name" className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                    Planet Name
                  </label>
                  <input
                    id="planet-name"
                    type="text"
                    maxLength={28}
                    value={planetName}
                    onChange={(e) => setPlanetName(e.target.value)}
                    className="mt-1 w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-base font-bold text-white"
                  />
                </div>

                {/* Planet Type */}
                <div>
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Planet Type
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "rocky", label: "Rocky" },
                      { id: "gas", label: "Gas Giant" },
                      { id: "ice", label: "Ice Giant" },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setPlanetType(pt.id as PlanetType)}
                        className={`rounded-xl border px-2 py-2 text-xs font-extrabold ${
                          planetType === pt.id
                            ? "border-emerald-300 bg-emerald-400 text-slate-950"
                            : "border-white/15 bg-white/5 text-slate-200"
                        }`}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Host Star Type (from Level 3!) */}
                <div>
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Host Star (From Level 3!)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(STAR_SPECS) as Array<[StarType, typeof STAR_SPECS[StarType]]>).map(([id, spec]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStarType(id)}
                        className={`rounded-xl border px-2 py-2 text-[11px] font-extrabold ${
                          starType === id
                            ? "border-amber-300 bg-amber-400 text-slate-950"
                            : "border-white/15 bg-white/5 text-slate-200"
                        }`}
                      >
                        {spec.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance Slider */}
                <div>
                  <div className="mb-1 flex justify-between text-xs font-extrabold text-amber-200">
                    <span className="flex items-center gap-1"><Sun className="h-4 w-4" /> Star Distance</span>
                    <span>{distanceAU.toFixed(1)} AU</span>
                  </div>
                  <input
                    type="range" min="0.3" max="2.5" step="0.1" value={distanceAU}
                    onChange={(e) => setDistanceAU(parseFloat(e.target.value))}
                    className="cosmic-slider w-full bg-gradient-to-r from-orange-500 via-emerald-400 to-cyan-400"
                  />
                  <div className="mt-1 flex justify-between text-[10px] font-bold text-slate-400">
                    <span className="flex items-center gap-0.5"><Flame className="h-3 w-3 text-orange-400" /> Close</span>
                    <span className="flex items-center gap-0.5">Far <Snowflake className="h-3 w-3 text-cyan-400" /></span>
                  </div>
                </div>

                {/* Atmosphere */}
                <div>
                  <div className="mb-1 flex justify-between text-xs font-extrabold text-cyan-200">
                    <span className="flex items-center gap-1"><Cloud className="h-4 w-4" /> Atmosphere</span>
                    <span>{atmosphere}%</span>
                  </div>
                  <input
                    type="range" min="0" max="100" step="1" value={atmosphere}
                    onChange={(e) => setAtmosphere(parseInt(e.target.value, 10))}
                    className="cosmic-slider w-full bg-gradient-to-r from-slate-600 via-cyan-400 to-amber-400"
                  />
                </div>

                {/* Water */}
                <div>
                  <div className="mb-1 flex justify-between text-xs font-extrabold text-blue-200">
                    <span className="flex items-center gap-1"><Droplets className="h-4 w-4" /> Water Level</span>
                    <span>{waterLevel}%</span>
                  </div>
                  <input
                    type="range" min="0" max="100" step="1" value={waterLevel}
                    onChange={(e) => setWaterLevel(parseInt(e.target.value, 10))}
                    className="cosmic-slider w-full bg-gradient-to-r from-amber-500 via-emerald-400 to-blue-500"
                  />
                </div>

                {/* Rings & Moons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setHasRings((v) => !v)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold ${
                      hasRings
                        ? "border-amber-300 bg-amber-400/20 text-amber-200"
                        : "border-white/15 bg-white/5 text-slate-300"
                    }`}
                  >
                    🪐 Icy Rings: {hasRings ? "ON" : "OFF"}
                  </button>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-slate-200">
                    <span>🌙 Moons:</span>
                    {[0, 1, 2, 3, 4].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMoons(m)}
                        className={`h-7 w-7 rounded-lg text-xs font-extrabold ${
                          moons === m ? "bg-cyan-400 text-slate-950" : "bg-white/10 text-slate-200"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSavePlanet}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:scale-[1.01]"
              >
                {justSaved ? (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Saved to Your Planet Log!
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    Save This Planet
                  </>
                )}
              </button>
            </div>
          </div>

          {savedPlanets.length > 0 && (
            <section className="rounded-3xl border border-white/10 bg-[#10183a]/85 p-6">
              <h2 className="font-display text-2xl font-bold text-white">
                Your Discovered Planets ({savedPlanets.length})
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {savedPlanets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPlanetName(p.name);
                      setDistanceAU(p.distanceAU);
                      setAtmosphere(p.atmosphere);
                      setWaterLevel(p.waterLevel);
                      if (p.planetType) setPlanetType(p.planetType);
                      if (p.starType) setStarType(p.starType);
                      if (typeof p.hasRings === "boolean") setHasRings(p.hasRings);
                      if (typeof p.moons === "number") setMoons(p.moons);
                    }}
                    className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 text-left hover:border-emerald-400/50"
                  >
                    <p className="font-display truncate text-lg font-bold text-white">{p.name}</p>
                    <p className="text-xs font-extrabold text-emerald-300">{p.status}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {p.distanceAU.toFixed(1)} AU • {p.temperatureC}°C • {p.moons ?? 0} moons
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
