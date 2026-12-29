"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Loader2,
  Save,
  Send,
  Sparkles,
  Star,
  Trash2,
  Undo2,
  Wand2,
} from "lucide-react";
import {
  addSavedConstellation,
  deleteSavedConstellation,
  loadState,
} from "@/lib/storage";
import type {
  ConstellationLine,
  ConstellationStar,
  SavedConstellation,
} from "@/lib/types";

const CANVAS_W = 760;
const CANVAS_H = 440;

const STAR_COLORS = [
  { name: "Solar Gold", hex: "#FDE047" },
  { name: "Cyan Giant", hex: "#67E8F9" },
  { name: "Nebula Rose", hex: "#F9A8D4" },
  { name: "Emerald Comet", hex: "#6EE7B7" },
];

interface TemplateDef {
  id: string;
  label: string;
  emoji: string;
  defaultName: string;
  stars: Array<[number, number]>;
  lines: Array<[number, number]>;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "dipper",
    label: "Big Dipper",
    emoji: "🥄",
    defaultName: "The Cosmic Soup Spoon",
    stars: [
      [150, 150],
      [250, 130],
      [340, 165],
      [425, 200],
      [455, 295],
      [585, 300],
      [615, 205],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    id: "rocket",
    label: "Star Rocket",
    emoji: "🚀",
    defaultName: "The Zooming Star Rocket",
    stars: [
      [380, 75],
      [325, 165],
      [435, 165],
      [325, 290],
      [435, 290],
      [265, 340],
      [495, 340],
      [380, 355],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [3, 5],
      [4, 6],
      [3, 7],
      [4, 7],
    ],
  },
  {
    id: "cat",
    label: "Space Cat",
    emoji: "🐱",
    defaultName: "Whiskers the Moon Cat",
    stars: [
      [275, 125],
      [310, 185],
      [450, 185],
      [485, 125],
      [510, 250],
      [460, 330],
      [300, 330],
      [250, 250],
      [380, 265],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
      [7, 8],
      [8, 4],
    ],
  },
];

export function ConstellationStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stars, setStars] = useState<ConstellationStar[]>([]);
  const [lines, setLines] = useState<ConstellationLine[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [starColor, setStarColor] = useState<string>(STAR_COLORS[0].hex);
  const [autoConnect, setAutoConnect] = useState(true);

  const [name, setName] = useState("My Awesome Star Dragon");
  const [story, setStory] = useState("");
  const [saved, setSaved] = useState<SavedConstellation[]>([]);
  const [justSaved, setJustSaved] = useState(false);

  const [askingMentor, setAskingMentor] = useState(false);
  const [mentorFeedback, setMentorFeedback] = useState<{
    reply: string;
    extraFact: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Deterministic twinkling background stars
  const bgStars = useMemo(
    () =>
      Array.from({ length: 95 }, (_, i) => ({
        x: ((i * 197 + 41) % 997) / 997,
        y: ((i * 313 + 73) % 991) / 991,
        r: (i % 3) * 0.65 + 0.6,
        phase: i * 0.55,
      })),
    []
  );

  useEffect(() => {
    setSaved(loadState().savedConstellations);
    // Start kids off with a welcoming 3-star sparkle triangle? No — keep a gentle hint text or load a fun starter!
  }, []);

  function drawScene(
    ctx: CanvasRenderingContext2D,
    t: number,
    includePosterTitle = false
  ) {
    // Rich cosmic night sky gradient
    const sky = ctx.createRadialGradient(
      CANVAS_W * 0.5,
      CANVAS_H * 0.35,
      40,
      CANVAS_W * 0.5,
      CANVAS_H * 0.5,
      CANVAS_W * 0.72
    );
    sky.addColorStop(0, "#1d275a");
    sky.addColorStop(0.55, "#0d1433");
    sky.addColorStop(1, "#050814");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Soft Milky Way nebula ribbon
    ctx.save();
    ctx.translate(CANVAS_W * 0.5, CANVAS_H * 0.5);
    ctx.rotate(-0.28);
    const mw = ctx.createRadialGradient(0, 0, 20, 0, 0, 380);
    mw.addColorStop(0, "rgba(34, 211, 238, 0.14)");
    mw.addColorStop(0.45, "rgba(167, 139, 250, 0.08)");
    mw.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = mw;
    ctx.scale(1.6, 0.42);
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Background twinkling stars
    for (const s of bgStars) {
      const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + s.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * CANVAS_W, s.y * CANVAS_H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Connected constellation lines (glowing!)
    ctx.save();
    ctx.lineCap = "round";
    for (const line of lines) {
      const a = stars[line.from];
      const b = stars[line.to];
      if (!a || !b) continue;
      // Outer soft glow
      ctx.strokeStyle = "rgba(103, 232, 249, 0.28)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      // Crisp bright line
      ctx.strokeStyle = "rgba(240, 249, 255, 0.9)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();

    // User's planted glowing stars
    stars.forEach((star, i) => {
      const isSelected = i === selectedIdx && !includePosterTitle;
      const pulse = 1 + 0.14 * Math.sin(t * 3 + i);
      const glowR = (star.size * 3.4 + (isSelected ? 8 : 0)) * pulse;

      const glow = ctx.createRadialGradient(
        star.x,
        star.y,
        1,
        star.x,
        star.y,
        glowR
      );
      glow.addColorStop(0, star.color);
      glow.addColorStop(0.45, `${star.color}55`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(star.x, star.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // 4-point sparkle cross
      ctx.fillStyle = "#FFFFFF";
      const sp = star.size * 1.65 * pulse;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y - sp);
      ctx.lineTo(star.x + sp * 0.24, star.y - sp * 0.24);
      ctx.lineTo(star.x + sp, star.y);
      ctx.lineTo(star.x + sp * 0.24, star.y + sp * 0.24);
      ctx.lineTo(star.x, star.y + sp);
      ctx.lineTo(star.x - sp * 0.24, star.y + sp * 0.24);
      ctx.lineTo(star.x - sp, star.y);
      ctx.lineTo(star.x - sp * 0.24, star.y - sp * 0.24);
      ctx.closePath();
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "#FBBF24";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    // Empty-canvas welcoming message
    if (stars.length === 0 && !includePosterTitle) {
      ctx.font = "700 22px Fredoka, Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      ctx.fillText(
        "✨ Tap anywhere in the sky to place glowing stars!",
        CANVAS_W / 2,
        CANVAS_H / 2 - 6
      );
      ctx.font = "600 14px Nunito, sans-serif";
      ctx.fillStyle = "rgba(103, 232, 249, 0.75)";
      ctx.fillText(
        "Or pick a fun shape template above to start!",
        CANVAS_W / 2,
        CANVAS_H / 2 + 22
      );
    }

    if (includePosterTitle) {
      ctx.fillStyle = "rgba(5, 8, 20, 0.65)";
      ctx.fillRect(0, CANVAS_H - 60, CANVAS_W, 60);
      ctx.font = "700 24px Fredoka, Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#FDE047";
      ctx.fillText(
        `★ ${name.trim() || "My Constellation"} ★`,
        CANVAS_W / 2,
        CANVAS_H - 28
      );
      ctx.font = "600 12px Nunito, sans-serif";
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(
        "Created in Cosmic Thinkers — Star Studio",
        CANVAS_W / 2,
        CANVAS_H - 10
      );
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const render = (time: number) => {
      drawScene(ctx, time * 0.001, false);
      animId = window.requestAnimationFrame(render);
    };
    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  });

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if kid clicked an existing star (within 22px)
    const hitIdx = stars.findIndex(
      (s) => Math.hypot(s.x - x, s.y - y) <= 22
    );

    if (hitIdx !== -1) {
      if (selectedIdx !== null && selectedIdx !== hitIdx) {
        const exists = lines.some(
          (l) =>
            (l.from === selectedIdx && l.to === hitIdx) ||
            (l.from === hitIdx && l.to === selectedIdx)
        );
        if (!exists) {
          setLines((prev) => [...prev, { from: selectedIdx, to: hitIdx }]);
        }
      }
      setSelectedIdx(hitIdx);
      return;
    }

    // Plant a new star
    const newStar: ConstellationStar = {
      x,
      y,
      color: starColor,
      size: 7 + (stars.length % 3) * 1.5,
    };
    const newIdx = stars.length;
    setStars((prev) => [...prev, newStar]);

    if (autoConnect && selectedIdx !== null && selectedIdx < newIdx) {
      setLines((prev) => [...prev, { from: selectedIdx, to: newIdx }]);
    }
    setSelectedIdx(newIdx);
  }

  function handleUndo() {
    if (stars.length === 0) return;
    const lastIdx = stars.length - 1;
    setStars((prev) => prev.slice(0, -1));
    setLines((prev) => prev.filter((l) => l.from !== lastIdx && l.to !== lastIdx));
    setSelectedIdx(lastIdx > 0 ? lastIdx - 1 : null);
  }

  function handleClear() {
    setStars([]);
    setLines([]);
    setSelectedIdx(null);
    setMentorFeedback(null);
  }

  function handleLoadTemplate(tpl: TemplateDef) {
    const newStars: ConstellationStar[] = tpl.stars.map(([x, y], i) => ({
      x,
      y,
      color: STAR_COLORS[i % STAR_COLORS.length].hex,
      size: i % 2 === 0 ? 8.5 : 7,
    }));
    const newLines: ConstellationLine[] = tpl.lines.map(([from, to]) => ({
      from,
      to,
    }));
    setStars(newStars);
    setLines(newLines);
    setSelectedIdx(newStars.length - 1);
    setName(tpl.defaultName);
    setMentorFeedback(null);
  }

  function handleRandomSky() {
    const count = 6 + Math.floor(Math.random() * 4);
    const newStars: ConstellationStar[] = [];
    const newLines: ConstellationLine[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const rx = 110 + Math.random() * 170;
      const ry = 70 + Math.random() * 110;
      newStars.push({
        x: Math.round(CANVAS_W / 2 + Math.cos(angle) * rx),
        y: Math.round(CANVAS_H / 2 + Math.sin(angle) * ry),
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)].hex,
        size: 6.5 + Math.random() * 3,
      });
      if (i > 0) newLines.push({ from: i - 1, to: i });
    }
    setStars(newStars);
    setLines(newLines);
    setSelectedIdx(newStars.length - 1);
    setMentorFeedback(null);
  }

  function makePosterDataUrl(): string {
    const offscreen = document.createElement("canvas");
    offscreen.width = CANVAS_W;
    offscreen.height = CANVAS_H;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return "";
    drawScene(ctx, 1.2, true);
    return offscreen.toDataURL("image/png");
  }

  function handleDownloadPoster() {
    if (stars.length === 0) return;
    const dataUrl = makePosterDataUrl();
    const link = document.createElement("a");
    const slug =
      name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
      "constellation";
    link.href = dataUrl;
    link.download = `cosmic-thinkers-${slug}.png`;
    link.click();
  }

  function handleSaveToGallery(
    extraReply?: { reply: string; extraFact: string }
  ) {
    if (stars.length === 0) {
      setError("Place at least 1 glowing star before saving your constellation!");
      return;
    }
    setError(null);
    const previewUrl = makePosterDataUrl();
    const entry: SavedConstellation = {
      id: `${Date.now()}`,
      name: name.trim() || "Mystery Constellation",
      story: story.trim() || "A brand-new star pattern discovered in Star Studio!",
      stars,
      lines,
      previewUrl,
      mentorReply: extraReply?.reply ?? mentorFeedback?.reply,
      extraFact: extraReply?.extraFact ?? mentorFeedback?.extraFact,
      createdAt: new Date().toISOString(),
    };
    const next = addSavedConstellation(entry);
    setSaved(next.savedConstellations);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  }

  async function handleAskMentor() {
    if (stars.length === 0) {
      setError("Draw a few stars first so Captain Vega can admire your constellation!");
      return;
    }
    setError(null);
    setAskingMentor(true);
    try {
      const res = await fetch("/api/mentor-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionName: `Constellation: ${name.trim() || "New Star Pattern"}`,
          philosophyPrompt: "What story or legend explains how your constellation appeared in the night sky?",
          theory: `I invented a ${stars.length}-star constellation with ${lines.length} glowing lines called "${name.trim() || "Mystery Star"}". My star legend is: ${story.trim() || "It watches over brave space explorers every night!"}`,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        extraFact?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Captain Vega couldn't see your star chart yet.");
      }
      const feedback = {
        reply: data.reply,
        extraFact: data.extraFact || "",
      };
      setMentorFeedback(feedback);
      handleSaveToGallery(feedback);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach Captain Vega right now."
      );
    } finally {
      setAskingMentor(false);
    }
  }

  function handleLoadSaved(item: SavedConstellation) {
    setStars(item.stars);
    setLines(item.lines);
    setSelectedIdx(item.stars.length > 0 ? item.stars.length - 1 : null);
    setName(item.name);
    setStory(item.story);
    setMentorFeedback(
      item.mentorReply
        ? { reply: item.mentorReply, extraFact: item.extraFact || "" }
        : null
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Creative Space Game
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Constellation <span className="text-amber-300">Star Studio</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-300">
            Tap the night sky to plant glowing stars, connect them into your own cosmic creature, write a star legend, and download your poster!
          </p>
        </div>

        {/* Fun One-Click Starter Templates */}
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl)}
              className="rounded-xl border border-cyan-400/35 bg-cyan-400/15 px-3.5 py-2 text-xs font-extrabold text-cyan-200 transition hover:bg-cyan-400/25"
            >
              {tpl.emoji} {tpl.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleRandomSky}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-extrabold text-amber-200 transition hover:bg-amber-400/25"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Surprise Me!
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Night Sky Canvas */}
        <div className="space-y-4 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-cyan-400/35 bg-[#060918] shadow-2xl">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onClick={handleCanvasClick}
              className="block h-auto w-full cursor-crosshair"
            />
          </div>

          {/* Drawing Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#10183a]/90 p-3.5">
            {/* Color Pickers */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Star Color:
              </span>
              {STAR_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  aria-label={`Select ${c.name}`}
                  onClick={() => setStarColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-7 w-7 rounded-full transition ${
                    starColor === c.hex
                      ? "scale-110 ring-4 ring-white/75"
                      : "opacity-80 hover:scale-105"
                  }`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoConnect((v) => !v)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  autoConnect
                    ? "border-cyan-400/50 bg-cyan-400/20 text-cyan-200"
                    : "border-white/15 bg-white/5 text-slate-300"
                }`}
              >
                Auto-Connect: {autoConnect ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={stars.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-white/20 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={stars.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-extrabold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Mentor Response */}
          {mentorFeedback && (
            <div className="animate-bounce-in rounded-2xl border border-cyan-400/40 bg-cyan-400/10 p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                <span className="text-lg">👩‍🚀</span>
                Captain Vega Loved Your Star Legend!
              </div>
              <p className="mt-2 text-base leading-relaxed text-white">
                {mentorFeedback.reply}
              </p>
              {mentorFeedback.extraFact && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-400/15 p-3 text-sm font-bold text-amber-100">
                  <Star className="mt-0.5 h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                  <span>Real Astronomy Fact: {mentorFeedback.extraFact}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Name, Legend & Actions Panel */}
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/15 bg-[#11193b]/95 p-6 shadow-2xl lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
              <span>{stars.length} Stars Placed</span>
              <span>{lines.length} Lines Connected</span>
            </div>

            <div>
              <label
                htmlFor="constellation-name"
                className="text-xs font-extrabold uppercase tracking-wider text-amber-300"
              >
                Name Your Constellation
              </label>
              <input
                id="constellation-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sir Barkalot the Space Dog"
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-base font-bold text-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              />
            </div>

            <div>
              <label
                htmlFor="constellation-story"
                className="text-xs font-extrabold uppercase tracking-wider text-cyan-300"
              >
                Write Its Space Legend
              </label>
              <textarea
                id="constellation-story"
                rows={4}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="How did your constellation fly up into the night sky?"
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 p-3.5 text-sm font-semibold text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleAskMentor}
              disabled={askingMentor || stars.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-400/25 transition hover:scale-[1.01] disabled:opacity-45"
            >
              {askingMentor ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending to Captain Vega...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Share Story with Captain Vega
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSaveToGallery()}
              disabled={stars.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:scale-[1.01] disabled:opacity-45"
            >
              {justSaved ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Saved to Your Sky Gallery!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save to My Sky Gallery
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={stars.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/20 disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              Download Star Poster (PNG)
            </button>
          </div>
        </div>
      </div>

      {/* Saved Sky Gallery */}
      {saved.length > 0 && (
        <section className="rounded-3xl border border-white/10 bg-[#10183a]/85 p-6">
          <h2 className="font-display text-2xl font-bold text-white">
            Your Sky Gallery ({saved.length})
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 transition hover:border-amber-400/50"
              >
                <button
                  type="button"
                  onClick={() => handleLoadSaved(item)}
                  className="block w-full text-left"
                >
                  {item.previewUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="aspect-[19/11] w-full object-cover"
                    />
                  )}
                  <div className="p-3.5">
                    <p className="font-display truncate text-base font-bold text-amber-200">
                      {item.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                      {item.story}
                    </p>
                  </div>
                </button>
                <div className="flex items-center justify-between border-t border-white/5 px-3.5 py-2 text-[11px] text-slate-400">
                  <span>{item.stars.length} stars</span>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => {
                      const next = deleteSavedConstellation(item.id);
                      setSaved(next.savedConstellations);
                    }}
                    className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
