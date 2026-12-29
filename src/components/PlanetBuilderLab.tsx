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

interface PlanetOutcome {
  label: string;
  badge: string;
  emoji: string;
  description: string;
  tip: string;
  temperatureC: number;
  colorClass: string;
  kind: "frozen" | "boiling" | "desert" | "ocean" | "habitable" | "barren";
}

function simulatePlanet(
  distanceAU: number,
  atmosphere: number,
  waterLevel: number
): PlanetOutcome {
  // Kid-friendly physics model anchored near Earth (1.0 AU, 55% atmo, 65% water -> ~15°C)
  const baseTempC = 285 / Math.sqrt(Math.max(0.25, distanceAU)) - 273;
  const greenhouseBoost = Math.pow(atmosphere / 50, 1.3) * 32;
  const albedoCooling = (waterLevel < 15 ? 4 : waterLevel > 85 ? 6 : 0) + (baseTempC < -20 ? 18 : 0);
  const temperatureC = Math.round(baseTempC + greenhouseBoost - albedoCooling);

  if (temperatureC < -12) {
    return {
      label: "Frozen Ice World",
      badge: "Too Cold!",
      emoji: "🧊",
      description:
        "Brrr! Your planet is locked in shimmering glaciers and frozen oceans. Even penguins would ask for extra mittens!",
      tip: "Move closer to the star or thicken the atmosphere blanket to trap more warmth.",
      temperatureC,
      colorClass: "border-cyan-400/50 bg-cyan-400/15 text-cyan-100",
      kind: "frozen",
    };
  }

  if (temperatureC > 65) {
    return {
      label: "Boiling Lava & Steam World",
      badge: "Too Hot!",
      emoji: "🌋",
      description:
        "Sizzle! All the water turns into thick sizzling clouds and glowing magma cracks light up the surface.",
      tip: "Slide the planet farther from the star or thin out the greenhouse atmosphere.",
      temperatureC,
      colorClass: "border-orange-400/50 bg-orange-500/20 text-orange-100",
      kind: "boiling",
    };
  }

  if (atmosphere < 18) {
    return {
      label: "Airless Dusty Rock",
      badge: "Needs Air!",
      emoji: "🪨",
      description:
        "The temperature is close, but without enough atmosphere to breathe and shield from space radiation, life can't settle in yet.",
      tip: "Turn up Atmosphere Thickness to around 40%–70% to give your planet a cozy sky!",
      temperatureC,
      colorClass: "border-slate-400/50 bg-slate-500/20 text-slate-100",
      kind: "barren",
    };
  }

  if (waterLevel < 20) {
    return {
      label: "Sunny Desert World",
      badge: "Needs Water!",
      emoji: "🏜️",
      description:
        "Warm breezes sweep across golden dunes and deep canyons! Add more water so oceans, rain, and alien plants can grow.",
      tip: "Raise Water Level between 35% and 80% to spark life!",
      temperatureC,
      colorClass: "border-amber-400/50 bg-amber-500/20 text-amber-100",
      kind: "desert",
    };
  }

  if (waterLevel > 88) {
    return {
      label: "Giant Ocean World",
      badge: "Splashy Life!",
      emoji: "🌊",
      description:
        "Endless sapphire seas wrap the whole planet! Tiny swimming alien creatures love your warm cosmic ocean.",
      tip: "Pull Water Level back a bit (40%–80%) if you want continents and forests too!",
      temperatureC,
      colorClass: "border-blue-400/50 bg-blue-500/20 text-blue-100",
      kind: "ocean",
    };
  }

  return {
    label: "Habitable Alien Paradise!",
    badge: "Goldilocks Zone! ✨",
    emoji: "👾",
    description:
      "Hooray! Your planet has cozy temperatures, sparkling oceans, fluffy clouds, and a breathable sky. Friendly glowing aliens are throwing a welcome party!",
    tip: "Try tweaking the sliders to discover every planet type — or name and save this masterpiece!",
    temperatureC,
    colorClass: "border-emerald-400/60 bg-emerald-500/20 text-emerald-100",
    kind: "habitable",
  };
}

export function PlanetBuilderLab() {
  const [distanceAU, setDistanceAU] = useState(1.0);
  const [atmosphere, setAtmosphere] = useState(55);
  const [waterLevel, setWaterLevel] = useState(65);
  const [planetName, setPlanetName] = useState("Zorgon Nova");
  const [savedPlanets, setSavedPlanets] = useState<SavedPlanet[]>([]);
  const [justSaved, setJustSaved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const outcome = useMemo(
    () => simulatePlanet(distanceAU, atmosphere, waterLevel),
    [distanceAU, atmosphere, waterLevel]
  );

  useEffect(() => {
    const state = loadState();
    setSavedPlanets(state.savedPlanets);
  }, []);

  // Animated HTML5 Canvas Planet Simulation
  useEffect(() => {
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

      // Deep space background
      const bg = ctx.createRadialGradient(w * 0.14, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.9);
      bg.addColorStop(0, outcome.kind === "boiling" ? "#3b170f" : "#15234b");
      bg.addColorStop(1, "#060918");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Twinkling stars
      for (const s of stars) {
        const alpha = 0.45 + 0.45 * Math.sin(t * 2 + s.phase);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Host star on the left side (glow scales subtly with closer distance)
      const starX = 64;
      const starY = h / 2;
      const starRadius = 48;
      const starGlowRadius = 115 + (2.5 - distanceAU) * 40;
      const starGlow = ctx.createRadialGradient(starX, starY, 12, starX, starY, starGlowRadius);
      starGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      starGlow.addColorStop(0.35, "rgba(251, 191, 36, 0.45)");
      starGlow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = starGlow;
      ctx.beginPath();
      ctx.arc(starX, starY, starGlowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(starX, starY, starRadius, 0, Math.PI * 2);
      ctx.fill();

      // Planet position responds in real time to Star Distance slider!
      const minX = 210;
      const maxX = w - 135;
      const normalizedDist = (distanceAU - 0.3) / (2.5 - 0.3);
      const px = minX + normalizedDist * (maxX - minX);
      const py = h / 2 + Math.sin(t * 1.4) * 7;
      const radius = 82;

      // Subtle dashed orbit track
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(minX, h / 2);
      ctx.lineTo(maxX, h / 2);
      ctx.stroke();
      ctx.restore();

      // Atmosphere halo
      if (atmosphere > 4) {
        const haloSize = radius + 10 + (atmosphere / 100) * 34;
        const halo = ctx.createRadialGradient(px, py, radius * 0.88, px, py, haloSize);
        const atmoColor =
          outcome.kind === "boiling"
            ? "249, 115, 22"
            : outcome.kind === "frozen"
            ? "103, 232, 249"
            : outcome.kind === "desert"
            ? "251, 191, 36"
            : outcome.kind === "habitable"
            ? "52, 211, 153"
            : "56, 189, 248";
        halo.addColorStop(0, `rgba(${atmoColor}, ${0.15 + (atmosphere / 100) * 0.5})`);
        halo.addColorStop(1, `rgba(${atmoColor}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, haloSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planet Base Clip
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.clip();

      // Base surface color by outcome
      const baseGrad = ctx.createRadialGradient(
        px - 32,
        py - 28,
        12,
        px,
        py,
        radius * 1.15
      );
      if (outcome.kind === "frozen") {
        baseGrad.addColorStop(0, "#E0F2FE");
        baseGrad.addColorStop(0.55, "#67E8F9");
        baseGrad.addColorStop(1, "#1D4ED8");
      } else if (outcome.kind === "boiling") {
        baseGrad.addColorStop(0, "#FEF08A");
        baseGrad.addColorStop(0.45, "#EA580C");
        baseGrad.addColorStop(1, "#450A0A");
      } else if (outcome.kind === "desert") {
        baseGrad.addColorStop(0, "#FDE68A");
        baseGrad.addColorStop(0.55, "#D97706");
        baseGrad.addColorStop(1, "#78350F");
      } else if (outcome.kind === "ocean") {
        baseGrad.addColorStop(0, "#38BDF8");
        baseGrad.addColorStop(0.6, "#0284C7");
        baseGrad.addColorStop(1, "#1E3A8A");
      } else if (outcome.kind === "barren") {
        baseGrad.addColorStop(0, "#CBD5E1");
        baseGrad.addColorStop(0.6, "#64748B");
        baseGrad.addColorStop(1, "#334155");
      } else {
        baseGrad.addColorStop(0, "#38BDF8");
        baseGrad.addColorStop(0.65, "#0369A1");
        baseGrad.addColorStop(1, "#0F172A");
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);

      // Animated rotating continents / features
      const spin = (t * 16) % (radius * 2.8);

      if (outcome.kind === "habitable" || (outcome.kind === "ocean" && waterLevel < 96)) {
        const landScale = Math.max(0.25, 1.15 - waterLevel / 100);
        ctx.fillStyle = "#34D399";
        for (let i = -1; i <= 1; i++) {
          const lx = px - radius + spin + i * (radius * 1.3);
          ctx.beginPath();
          ctx.ellipse(lx, py - 12, 30 * landScale, 20 * landScale, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#10B981";
          ctx.beginPath();
          ctx.ellipse(lx + 24, py + 24, 24 * landScale, 15 * landScale, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#34D399";
        }
      } else if (outcome.kind === "frozen") {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.ellipse(px, py - radius + 16, 62, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px, py + radius - 16, 62, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (outcome.kind === "boiling") {
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 4;
        for (let i = 0; i < 4; i++) {
          const oy = py - 42 + i * 26;
          ctx.beginPath();
          ctx.moveTo(px - 70, oy);
          ctx.quadraticCurveTo(px - 20 + Math.sin(t * 2 + i) * 14, oy + 12, px + 70, oy - 6);
          ctx.stroke();
        }
      } else if (outcome.kind === "barren") {
        ctx.fillStyle = "rgba(30,41,59,0.45)";
        ctx.beginPath();
        ctx.arc(px - 22, py - 14, 14, 0, Math.PI * 2);
        ctx.arc(px + 26, py + 16, 18, 0, Math.PI * 2);
        ctx.arc(px + 10, py - 32, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Swirling atmosphere cloud bands
      if (atmosphere > 22) {
        const cloudAlpha = Math.min(0.68, (atmosphere - 20) / 110);
        ctx.fillStyle =
          outcome.kind === "boiling"
            ? `rgba(253,186,116,${cloudAlpha})`
            : `rgba(255,255,255,${cloudAlpha})`;
        for (let i = 0; i < 3; i++) {
          const cx = px - radius + ((t * (22 + i * 7) + i * 65) % (radius * 2.5));
          const cy = py - 35 + i * 32;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 34, 8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Day/night curved shading opposite the star on the left
      const shade = ctx.createRadialGradient(
        px - radius * 0.65,
        py - 12,
        18,
        px + radius * 0.25,
        py,
        radius * 1.15
      );
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(0.7, "rgba(2,6,23,0.12)");
      shade.addColorStop(1, "rgba(2,6,23,0.72)");
      ctx.fillStyle = shade;
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
      ctx.restore();

      // Cute floating alien buddies & tiny moon when habitable!
      if (outcome.kind === "habitable" || outcome.kind === "ocean") {
        const angle = t * 1.1;
        const ax = px + Math.cos(angle) * (radius + 26);
        const ay = py + Math.sin(angle) * (radius * 0.42);
        // tiny glowing alien saucer!
        ctx.fillStyle = "#34D399";
        ctx.beginPath();
        ctx.arc(ax, ay - 3, 6, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#FBBF24";
        ctx.beginPath();
        ctx.ellipse(ax, ay, 12, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planet label badge right below planet
      ctx.font = "700 15px Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#F8FAFC";
      ctx.fillText(planetName.trim() || "My Planet", px, py + radius + 34);
      ctx.font = "700 12px Nunito, sans-serif";
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(`${distanceAU.toFixed(1)} AU from star`, px, py + radius + 52);

      animId = window.requestAnimationFrame(draw);
    }

    animId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animId);
  }, [distanceAU, atmosphere, waterLevel, outcome.kind, planetName]);

  function applyPreset(dist: number, atmo: number, water: number, name: string) {
    setDistanceAU(dist);
    setAtmosphere(atmo);
    setWaterLevel(water);
    setPlanetName(name);
  }

  function handleSavePlanet() {
    const cleanName = planetName.trim() || "Mystery World";
    const entry: SavedPlanet = {
      id: `${Date.now()}`,
      name: cleanName,
      distanceAU,
      atmosphere,
      waterLevel,
      status: outcome.label,
      temperatureC: outcome.temperatureC,
      createdAt: new Date().toISOString(),
    };
    const next = addSavedPlanet(entry);
    setSavedPlanets(next.savedPlanets);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  }

  const temperatureF = Math.round((outcome.temperatureC * 9) / 5 + 32);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
            <FlaskConical className="h-3.5 w-3.5" />
            Interactive Space Lab
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Planet <span className="text-emerald-300">Builder Lab</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-300">
            Slide the controls to design your own world! Can you find the Goldilocks Zone where oceans sparkle and friendly aliens move in?
          </p>
        </div>

        {/* Fun One-Click Presets */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset(1.0, 55, 65, "Greenhaven")}
            className="rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-400/25"
          >
            🌍 Try Earth-Like
          </button>
          <button
            type="button"
            onClick={() => applyPreset(2.2, 20, 40, "Frostbite IX")}
            className="rounded-xl border border-cyan-400/40 bg-cyan-400/15 px-3.5 py-2 text-xs font-extrabold text-cyan-200 hover:bg-cyan-400/25"
          >
            🧊 Ice World
          </button>
          <button
            type="button"
            onClick={() => applyPreset(0.4, 85, 10, "Magma Pop")}
            className="rounded-xl border border-orange-400/40 bg-orange-400/15 px-3.5 py-2 text-xs font-extrabold text-orange-200 hover:bg-orange-400/25"
          >
            🌋 Lava World
          </button>
        </div>
      </header>

      {/* Live Canvas + Result Readout */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-cyan-400/30 bg-[#080d20] shadow-2xl lg:col-span-7">
          <canvas
            ref={canvasRef}
            width={680}
            height={380}
            className="h-auto w-full"
          />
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
            <p className="mt-2.5 text-sm font-semibold leading-relaxed sm:text-base">
              {outcome.description}
            </p>
            <p className="mt-2 text-xs font-bold opacity-90">
              💡 Lab Tip: {outcome.tip}
            </p>
          </div>
        </div>

        {/* Sliders Panel */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-white/15 bg-[#11193b]/95 p-6 shadow-2xl lg:col-span-5">
          <div className="space-y-6">
            <div>
              <label
                htmlFor="planet-name"
                className="text-xs font-extrabold uppercase tracking-wider text-cyan-300"
              >
                Planet Name
              </label>
              <input
                id="planet-name"
                type="text"
                maxLength={28}
                value={planetName}
                onChange={(e) => setPlanetName(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-base font-bold text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            </div>

            {/* Slider 1: Star Distance */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="distance-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-amber-200"
                >
                  <Sun className="h-5 w-5 text-amber-300" />
                  Star Distance
                </label>
                <span className="rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-extrabold text-amber-200">
                  {distanceAU.toFixed(1)} AU
                </span>
              </div>
              <input
                id="distance-slider"
                type="range"
                min="0.3"
                max="2.5"
                step="0.1"
                value={distanceAU}
                onChange={(e) => setDistanceAU(parseFloat(e.target.value))}
                className="cosmic-slider w-full bg-gradient-to-r from-orange-500 via-emerald-400 to-cyan-400"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-bold text-slate-400">
                <span className="flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-orange-400" /> Super Close
                </span>
                <span>Earth = 1.0 AU</span>
                <span className="flex items-center gap-1">
                  Super Far <Snowflake className="h-3.5 w-3.5 text-cyan-400" />
                </span>
              </div>
            </div>

            {/* Slider 2: Atmosphere Thickness */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="atmo-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-cyan-200"
                >
                  <Cloud className="h-5 w-5 text-cyan-300" />
                  Atmosphere Thickness
                </label>
                <span className="rounded-full bg-cyan-400/20 px-3 py-0.5 text-xs font-extrabold text-cyan-200">
                  {atmosphere}%
                </span>
              </div>
              <input
                id="atmo-slider"
                type="range"
                min="0"
                max="100"
                step="1"
                value={atmosphere}
                onChange={(e) => setAtmosphere(parseInt(e.target.value, 10))}
                className="cosmic-slider w-full bg-gradient-to-r from-slate-600 via-cyan-400 to-amber-400"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-bold text-slate-400">
                <span>No Air (0%)</span>
                <span>Cozy Blanket</span>
                <span>Thick Sauna (100%)</span>
              </div>
            </div>

            {/* Slider 3: Water Level */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="water-slider"
                  className="flex items-center gap-2 text-sm font-extrabold text-emerald-200"
                >
                  <Droplets className="h-5 w-5 text-blue-300" />
                  Water Level
                </label>
                <span className="rounded-full bg-blue-400/20 px-3 py-0.5 text-xs font-extrabold text-blue-200">
                  {waterLevel}%
                </span>
              </div>
              <input
                id="water-slider"
                type="range"
                min="0"
                max="100"
                step="1"
                value={waterLevel}
                onChange={(e) => setWaterLevel(parseInt(e.target.value, 10))}
                className="cosmic-slider w-full bg-gradient-to-r from-amber-500 via-emerald-400 to-blue-500"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-bold text-slate-400">
                <span>Dry Desert (0%)</span>
                <span>Oceans & Land</span>
                <span>All Ocean (100%)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSavePlanet}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-400/25 transition hover:scale-[1.01] hover:from-emerald-300 hover:to-cyan-300"
          >
            {justSaved ? (
              <>
                <Sparkles className="h-5 w-5" />
                Saved to Your Galaxy Log!
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save This Planet to My Galaxy Log
              </>
            )}
          </button>
        </div>
      </div>

      {/* Saved Planets Gallery */}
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
                onClick={() =>
                  applyPreset(p.distanceAU, p.atmosphere, p.waterLevel, p.name)
                }
                className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 text-left transition hover:border-emerald-400/50 hover:bg-emerald-400/10"
              >
                <p className="font-display text-lg font-bold text-white truncate">
                  {p.name}
                </p>
                <p className="text-xs font-extrabold text-emerald-300">
                  {p.status}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {p.distanceAU.toFixed(1)} AU • {p.atmosphere}% air • {p.waterLevel}% water • {p.temperatureC}°C
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
