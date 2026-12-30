"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Save, Sparkles } from "lucide-react";
import { addSavedGalaxy, loadState } from "@/lib/storage";
import type { SavedGalaxy } from "@/lib/types";

type GalaxyShape = "spiral" | "barred" | "elliptical" | "ring";

const COLOR_THEMES: Record<string, { label: string; core: string; arm: string; dust: string }> = {
  cyan: { label: "Cosmic Cyan", core: "#FEF9C3", arm: "#22D3EE", dust: "#818CF8" },
  purple: { label: "Royal Violet", core: "#FDE68A", arm: "#C084FC", dust: "#38BDF8" },
  rose: { label: "Star Nursery", core: "#FFFFFF", arm: "#FB7185", dust: "#FBBF24" },
  gold: { label: "Golden Core", core: "#FFFFFF", arm: "#FBBF24", dust: "#FB923C" },
};

export function GalaxyBuilder() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [name, setName] = useState("Nebula Swirl Alpha");
  const [shape, setShape] = useState<GalaxyShape>("barred");
  const [starCountBillions, setStarCountBillions] = useState(200);
  const [spinSpeed, setSpinSpeed] = useState(1.2);
  const [colorTheme, setColorTheme] = useState("cyan");
  const [darkMatterHalo, setDarkMatterHalo] = useState(true);
  const [blackHoleCore, setBlackHoleCore] = useState(true);
  const [savedGalaxies, setSavedGalaxies] = useState<SavedGalaxy[]>([]);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setSavedGalaxies(loadState().savedGalaxies);
  }, []);

  const particles = useMemo(() => {
    const count = Math.round((starCountBillions / 400) * 900);
    return Array.from({ length: count }, (_, i) => {
      const randA = ((i * 9301 + 49297) % 233280) / 233280;
      const randB = ((i * 4129 + 12345) % 233280) / 233280;
      const armIdx = i % 3;
      const rNorm = Math.pow(randA, 0.72);
      return { randA, randB, armIdx, rNorm, size: randB > 0.85 ? 2.4 : 1.3 };
    });
  }, [starCountBillions]);

  function drawGalaxy(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, poster = false) {
    const theme = COLOR_THEMES[colorTheme] ?? COLOR_THEMES.cyan;
    const cx = w / 2;
    const cy = h / 2;

    ctx.fillStyle = "#040714";
    ctx.fillRect(0, 0, w, h);

    // Distant background field stars
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) * 0.12})`;
      ctx.beginPath();
      ctx.arc((i * 157) % w, (i * 89) % h, (i % 2) + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional Dark Matter Invisible-Glue Halo (Level 6!)
    if (darkMatterHalo) {
      const dm = ctx.createRadialGradient(cx, cy, 40, cx, cy, 200);
      dm.addColorStop(0, "rgba(129,140,248,0.16)");
      dm.addColorStop(0.65, "rgba(99,102,241,0.14)");
      dm.addColorStop(1, "rgba(99,102,241,0)");
      ctx.fillStyle = dm;
      ctx.beginPath();
      ctx.arc(cx, cy, 200, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = "rgba(167,139,250,0.38)";
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Core nebula glow
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 130);
    glow.addColorStop(0, `${theme.core}AA`);
    glow.addColorStop(0.35, `${theme.arm}44`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 130, 0, Math.PI * 2);
    ctx.fill();

    // Swirling stars by galaxy shape
    const rot = t * 0.25 * spinSpeed;
    for (const p of particles) {
      let x = cx;
      let y = cy;
      if (shape === "spiral") {
        const radius = p.rNorm * 165;
        const angle = p.armIdx * ((Math.PI * 2) / 3) + p.rNorm * 4.2 + (p.randB - 0.5) * 0.8 + rot;
        x = cx + Math.cos(angle) * radius;
        y = cy + Math.sin(angle) * radius * 0.62;
      } else if (shape === "barred") {
        if (p.rNorm < 0.28) {
          const barLen = (p.randB - 0.5) * 95;
          const barWid = (p.rNorm - 0.14) * 32;
          x = cx + barLen * Math.cos(rot) - barWid * Math.sin(rot);
          y = cy + (barLen * Math.sin(rot) + barWid * Math.cos(rot)) * 0.65;
        } else {
          const radius = p.rNorm * 165;
          const arm = p.armIdx % 2 === 0 ? 0 : Math.PI;
          const angle = arm + p.rNorm * 3.8 + (p.randB - 0.5) * 0.65 + rot;
          x = cx + Math.cos(angle) * radius;
          y = cy + Math.sin(angle) * radius * 0.62;
        }
      } else if (shape === "elliptical") {
        const radius = p.rNorm * 145;
        const angle = p.randB * Math.PI * 2 + rot * 0.25;
        x = cx + Math.cos(angle) * radius;
        y = cy + Math.sin(angle) * radius * 0.72;
      } else {
        // Ring galaxy!
        const radius = 98 + (p.randB - 0.5) * 38;
        const angle = p.randA * Math.PI * 2 + rot * 0.8;
        x = cx + Math.cos(angle) * radius;
        y = cy + Math.sin(angle) * radius * 0.62;
      }

      ctx.fillStyle = p.rNorm < 0.24 ? theme.core : p.randB > 0.45 ? theme.arm : theme.dust;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional Central Supermassive Black Hole (Level 5!)
    if (blackHoleCore) {
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 10, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#020617";
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    if (poster) {
      ctx.fillStyle = "rgba(4,7,20,0.72)";
      ctx.fillRect(0, h - 54, w, 54);
      ctx.textAlign = "center";
      ctx.fillStyle = "#FDE047";
      ctx.font = "700 22px Fredoka, sans-serif";
      ctx.fillText(`🌌 ${name.trim() || "My Galaxy"} (${starCountBillions}B Stars)`, cx, h - 22);
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const render = (time: number) => {
      drawGalaxy(ctx, canvas.width, canvas.height, time * 0.001, false);
      animId = window.requestAnimationFrame(render);
    };
    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  });

  function handleSaveGalaxy() {
    const entry: SavedGalaxy = {
      id: `${Date.now()}`,
      name: name.trim() || "Mystery Galaxy",
      shape,
      starCountBillions,
      spinSpeed,
      colorTheme,
      darkMatterHalo,
      blackHoleCore,
      createdAt: new Date().toISOString(),
    };
    setSavedGalaxies(addSavedGalaxy(entry).savedGalaxies);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  }

  function handleDownloadPoster() {
    const off = document.createElement("canvas");
    off.width = 680;
    off.height = 400;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    drawGalaxy(ctx, 680, 400, 1.5, true);
    const a = document.createElement("a");
    a.href = off.toDataURL("image/png");
    a.download = `cosmic-thinkers-galaxy.png`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-purple-400/35 bg-[#040714] shadow-2xl lg:col-span-7">
          <canvas ref={canvasRef} width={680} height={400} className="h-auto w-full" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#10183a]/90 p-4 text-xs font-bold text-purple-200">
            <span>
              Shape: <strong className="uppercase text-white">{shape}</strong> •{" "}
              <strong className="text-amber-300">{starCountBillions} Billion Stars</strong>
            </span>
            <div className="flex gap-2">
              {darkMatterHalo && (
                <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-indigo-200">
                  Dark Matter Glue ON
                </span>
              )}
              {blackHoleCore && (
                <span className="rounded-full bg-orange-500/25 px-2.5 py-0.5 text-orange-200">
                  Supermassive Black Hole ON
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/15 bg-[#11193b]/95 p-6 shadow-2xl lg:col-span-5">
          <div className="space-y-5">
            <div>
              <label htmlFor="galaxy-name" className="text-xs font-extrabold uppercase tracking-wider text-purple-300">
                Galaxy Name
              </label>
              <input
                id="galaxy-name"
                type="text"
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-base font-bold text-white"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                Galaxy Shape (From Level 4!)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "barred", label: "Milky Way (Barred)" },
                  { id: "spiral", label: "Spiral Pinwheel" },
                  { id: "elliptical", label: "Giant Oval" },
                  { id: "ring", label: "Cosmic Ring" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShape(s.id as GalaxyShape)}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      shape === s.id
                        ? "border-purple-300 bg-purple-400 text-slate-950"
                        : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-extrabold text-amber-200">
                <span>Number of Stars</span>
                <span>{starCountBillions} Billion</span>
              </div>
              <input
                type="range"
                min="50"
                max="400"
                step="10"
                value={starCountBillions}
                onChange={(e) => setStarCountBillions(Number(e.target.value))}
                className="cosmic-slider w-full bg-gradient-to-r from-cyan-400 to-purple-500"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-extrabold text-cyan-200">
                <span>Spin Speed</span>
                <span>{spinSpeed.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="0.2"
                value={spinSpeed}
                onChange={(e) => setSpinSpeed(Number(e.target.value))}
                className="cosmic-slider w-full bg-gradient-to-r from-slate-600 to-emerald-400"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(COLOR_THEMES).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setColorTheme(k)}
                  className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold ${
                    colorTheme === k
                      ? "border-white bg-white/20 text-white"
                      : "border-white/10 bg-white/5 text-slate-300"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDarkMatterHalo((v) => !v)}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${
                  darkMatterHalo
                    ? "border-indigo-400 bg-indigo-500/25 text-indigo-100"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                Dark Matter: {darkMatterHalo ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setBlackHoleCore((v) => !v)}
                className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${
                  blackHoleCore
                    ? "border-orange-400 bg-orange-500/25 text-orange-100"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                Black Hole: {blackHoleCore ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleSaveGalaxy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-400 to-cyan-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:scale-[1.01]"
            >
              {justSaved ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Saved to Your Galaxy Log!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save My Galaxy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-white/20"
            >
              <Download className="h-4 w-4" />
              Download Galaxy Poster (PNG)
            </button>
          </div>
        </div>
      </div>

      {savedGalaxies.length > 0 && (
        <section className="rounded-3xl border border-white/10 bg-[#10183a]/85 p-6">
          <h3 className="font-display text-xl font-bold text-white">
            Your Created Galaxies ({savedGalaxies.length})
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {savedGalaxies.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setName(g.name);
                  setShape(g.shape);
                  setStarCountBillions(g.starCountBillions);
                  setSpinSpeed(g.spinSpeed);
                  setColorTheme(g.colorTheme);
                  setDarkMatterHalo(g.darkMatterHalo);
                  setBlackHoleCore(g.blackHoleCore);
                }}
                className="rounded-2xl border border-white/10 bg-slate-950/55 p-3.5 text-left hover:border-purple-400/50"
              >
                <p className="font-display truncate text-base font-bold text-purple-200">{g.name}</p>
                <p className="text-xs text-slate-300">
                  {g.shape.toUpperCase()} • {g.starCountBillions}B stars
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
