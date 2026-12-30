"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eraser,
  Loader2,
  Save,
  Send,
  Sparkles,
  Star,
  Target,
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

type SkyTheme = "midnight" | "aurora" | "milkyway";
type ToolMode = "stars" | "nebula" | "planet";

interface StickerStamp {
  x: number;
  y: number;
  kind: "nebula" | "planet";
  color: string;
  size: number;
}

interface TemplateDef {
  id: string;
  label: string;
  emoji: string;
  defaultName: string;
  clue: string;
  stars: Array<[number, number]>;
  lines: Array<[number, number]>;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "dipper",
    label: "Big Dipper",
    emoji: "🥄",
    defaultName: "The Cosmic Soup Spoon",
    clue: "I look like a giant soup ladle in Ursa Major and point straight toward the North Star!",
    stars: [
      [150, 150], [250, 130], [340, 165], [425, 200], [455, 295], [585, 300], [615, 205],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    id: "orion",
    label: "Orion",
    emoji: "🏹",
    defaultName: "Orion the Hunter",
    clue: "Look for my 3 super-bright stars lined up in a row like a cosmic belt!",
    stars: [
      [285, 100], [475, 115], [330, 225], [380, 232], [430, 240], [275, 360], [490, 345],
    ],
    lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
  },
  {
    id: "cassiopeia",
    label: "Cassiopeia",
    emoji: "👑",
    defaultName: "Queen Cassiopeia's W",
    clue: "I glow like a giant zig-zag letter W (or M) right across the Milky Way!",
    stars: [
      [145, 155], [265, 305], [385, 195], [505, 315], [620, 135],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    id: "rocket",
    label: "Star Rocket",
    emoji: "🚀",
    defaultName: "The Zooming Star Rocket",
    clue: "I blast upward with two triangle fins and a pointy nose cone!",
    stars: [
      [380, 75], [325, 165], [435, 165], [325, 290], [435, 290], [265, 340], [495, 340], [380, 355],
    ],
    lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [3, 7], [4, 7]],
  },
  {
    id: "cat",
    label: "Space Cat",
    emoji: "🐱",
    defaultName: "Whiskers the Moon Cat",
    clue: "I have two pointy ears, whiskers, and purr in zero gravity!",
    stars: [
      [275, 125], [310, 185], [450, 185], [485, 125], [510, 250], [460, 330], [300, 330], [250, 250], [380, 265],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [7, 8], [8, 4]],
  },
];

export function ConstellationStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stars, setStars] = useState<ConstellationStar[]>([]);
  const [lines, setLines] = useState<ConstellationLine[]>([]);
  const [stickers, setStickers] = useState<StickerStamp[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [starColor, setStarColor] = useState<string>(STAR_COLORS[0].hex);
  const [autoConnect, setAutoConnect] = useState(true);
  const [toolMode, setToolMode] = useState<ToolMode>("stars");
  const [skyTheme, setSkyTheme] = useState<SkyTheme>("milkyway");
  const [showNumbers, setShowNumbers] = useState(false);

  // Shooting meteor animation state
  const meteorRef = useRef({ x: -100, y: 60, active: false, nextAt: 2.5 });

  // Interactive Sky Quiz Challenge!
  const [quizActive, setQuizActive] = useState(false);
  const [quizTarget, setQuizTarget] = useState<TemplateDef | null>(null);
  const [quizOptions, setQuizOptions] = useState<TemplateDef[]>([]);
  const [quizStatus, setQuizStatus] = useState<"guessing" | "correct" | "wrong">("guessing");
  const [quizStreak, setQuizStreak] = useState(0);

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

  const bgStars = useMemo(
    () =>
      Array.from({ length: 105 }, (_, i) => ({
        x: ((i * 197 + 41) % 997) / 997,
        y: ((i * 313 + 73) % 991) / 991,
        r: (i % 3) * 0.65 + 0.6,
        phase: i * 0.55,
      })),
    []
  );

  useEffect(() => {
    setSaved(loadState().savedConstellations);
  }, []);

  function startSkyQuiz() {
    const target = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
    const others = TEMPLATES.filter((t) => t.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    const options = [target, ...others].sort(() => Math.random() - 0.5);

    setQuizActive(true);
    setQuizTarget(target);
    setQuizOptions(options);
    setQuizStatus("guessing");
    setStickers([]);
    setStars(
      target.stars.map(([x, y], i) => ({
        x,
        y,
        color: STAR_COLORS[i % STAR_COLORS.length].hex,
        size: 8,
      }))
    );
    setLines(target.lines.map(([from, to]) => ({ from, to })));
    setSelectedIdx(null);
    setName("Mystery Constellation!");
  }

  function handleGuessQuiz(picked: TemplateDef) {
    if (!quizTarget || quizStatus !== "guessing") return;
    if (picked.id === quizTarget.id) {
      setQuizStatus("correct");
      setQuizStreak((s) => s + 1);
      setName(quizTarget.label);
    } else {
      setQuizStatus("wrong");
      setQuizStreak(0);
    }
  }

  function drawScene(
    ctx: CanvasRenderingContext2D,
    t: number,
    includePosterTitle = false
  ) {
    // Sky theme gradients
    const sky = ctx.createRadialGradient(
      CANVAS_W * 0.5,
      CANVAS_H * 0.35,
      40,
      CANVAS_W * 0.5,
      CANVAS_H * 0.5,
      CANVAS_W * 0.72
    );
    if (skyTheme === "aurora") {
      sky.addColorStop(0, "#103a49");
      sky.addColorStop(0.55, "#0d1b3a");
      sky.addColorStop(1, "#050914");
    } else if (skyTheme === "midnight") {
      sky.addColorStop(0, "#12193d");
      sky.addColorStop(0.65, "#070b1e");
      sky.addColorStop(1, "#02040b");
    } else {
      sky.addColorStop(0, "#1f2660");
      sky.addColorStop(0.55, "#0d1433");
      sky.addColorStop(1, "#050814");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Aurora curtains or Milky Way ribbon
    if (skyTheme === "aurora") {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.beginPath();
        const baseY = 95 + i * 32;
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= CANVAS_W; x += 40) {
          const wave = Math.sin(x * 0.008 + t * 1.1 + i * 1.6) * 28;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(CANVAS_W, baseY + 120);
        ctx.lineTo(0, baseY + 120);
        ctx.closePath();
        const aur = ctx.createLinearGradient(0, baseY - 25, 0, baseY + 110);
        aur.addColorStop(0, "rgba(52, 211, 153, 0.22)");
        aur.addColorStop(0.5, "rgba(34, 211, 238, 0.14)");
        aur.addColorStop(1, "rgba(167, 139, 250, 0)");
        ctx.fillStyle = aur;
        ctx.fill();
        ctx.restore();
      }
    } else if (skyTheme === "milkyway") {
      ctx.save();
      ctx.translate(CANVAS_W * 0.5, CANVAS_H * 0.5);
      ctx.rotate(-0.28);
      const mw = ctx.createRadialGradient(0, 0, 20, 0, 0, 390);
      mw.addColorStop(0, "rgba(34, 211, 238, 0.16)");
      mw.addColorStop(0.45, "rgba(167, 139, 250, 0.1)");
      mw.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = mw;
      ctx.scale(1.6, 0.44);
      ctx.beginPath();
      ctx.arc(0, 0, 330, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Background twinkling stars
    for (const s of bgStars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + s.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * CANVAS_W, s.y * CANVAS_H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live Shooting Star / Meteor streak!
    if (!includePosterTitle) {
      const m = meteorRef.current;
      if (!m.active && t >= m.nextAt) {
        m.active = true;
        m.x = 60 + Math.random() * 240;
        m.y = 20 + Math.random() * 120;
      }
      if (m.active) {
        m.x += 9;
        m.y += 4.2;
        const grad = ctx.createLinearGradient(m.x - 85, m.y - 38, m.x, m.y);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(1, "rgba(253,224,71,0.95)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(m.x - 85, m.y - 38);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(m.x, m.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (m.x > CANVAS_W + 100 || m.y > CANVAS_H + 60) {
          m.active = false;
          m.nextAt = t + 3.5 + Math.random() * 4;
        }
      }
    }

    // Nebula & Planet Stickers behind constellation lines
    for (const st of stickers) {
      if (st.kind === "nebula") {
        const ng = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, st.size * 1.9);
        ng.addColorStop(0, `${st.color}88`);
        ng.addColorStop(0.5, `${st.color}33`);
        ng.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.size * 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cute tiny ringed sticker planet
        ctx.save();
        ctx.strokeStyle = "#FDE04788";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(st.x, st.y, st.size * 1.5, st.size * 0.45, -0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Connected glowing constellation lines with subtle pulse
    ctx.save();
    ctx.lineCap = "round";
    const glowAlpha = 0.22 + 0.14 * Math.sin(t * 2.5);
    for (const line of lines) {
      const a = stars[line.from];
      const b = stars[line.to];
      if (!a || !b) continue;
      ctx.strokeStyle = `rgba(103, 232, 249, ${glowAlpha})`;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.strokeStyle = "rgba(240, 249, 255, 0.92)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();

    // Planted glowing stars
    stars.forEach((star, i) => {
      const isSelected = i === selectedIdx && !includePosterTitle && !quizActive;
      const pulse = 1 + 0.14 * Math.sin(t * 3 + i);
      const glowR = (star.size * 3.5 + (isSelected ? 8 : 0)) * pulse;

      const glow = ctx.createRadialGradient(star.x, star.y, 1, star.x, star.y, glowR);
      glow.addColorStop(0, star.color);
      glow.addColorStop(0.45, `${star.color}55`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(star.x, star.y, glowR, 0, Math.PI * 2);
      ctx.fill();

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

      if (showNumbers && !includePosterTitle) {
        ctx.font = "700 12px Nunito, sans-serif";
        ctx.fillStyle = "#FDE047";
        ctx.textAlign = "center";
        ctx.fillText(`${i + 1}`, star.x, star.y - star.size - 8);
      }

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

    if (stars.length === 0 && stickers.length === 0 && !includePosterTitle) {
      ctx.font = "700 22px Fredoka, Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
      ctx.fillText(
        "✨ Tap anywhere to plant stars, nebula clouds, or planets!",
        CANVAS_W / 2,
        CANVAS_H / 2 - 8
      );
      ctx.font = "600 14px Nunito, sans-serif";
      ctx.fillStyle = "rgba(103, 232, 249, 0.8)";
      ctx.fillText(
        "Or try the new Sky Quiz Challenge above!",
        CANVAS_W / 2,
        CANVAS_H / 2 + 22
      );
    }

    if (includePosterTitle) {
      ctx.fillStyle = "rgba(5, 8, 20, 0.68)";
      ctx.fillRect(0, CANVAS_H - 60, CANVAS_W, 60);
      ctx.font = "700 24px Fredoka, Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#FDE047";
      ctx.fillText(`★ ${name.trim() || "My Constellation"} ★`, CANVAS_W / 2, CANVAS_H - 28);
      ctx.font = "600 12px Nunito, sans-serif";
      ctx.fillStyle = "#94A3B8";
      ctx.fillText("Created in Cosmic Thinkers — Star Studio", CANVAS_W / 2, CANVAS_H - 10);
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
    if (quizActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * CANVAS_W) / rect.width;
    const y = ((e.clientY - rect.top) * CANVAS_H) / rect.height;

    if (toolMode === "nebula" || toolMode === "planet") {
      setStickers((prev) => [
        ...prev,
        {
          x,
          y,
          kind: toolMode,
          color: starColor,
          size: toolMode === "nebula" ? 36 : 18,
        },
      ]);
      return;
    }

    const hitIdx = stars.findIndex((s) => Math.hypot(s.x - x, s.y - y) <= 22);
    if (hitIdx !== -1) {
      if (selectedIdx !== null && selectedIdx !== hitIdx) {
        const exists = lines.some(
          (l) =>
            (l.from === selectedIdx && l.to === hitIdx) ||
            (l.from === hitIdx && l.to === selectedIdx)
        );
        if (!exists) setLines((prev) => [...prev, { from: selectedIdx, to: hitIdx }]);
      }
      setSelectedIdx(hitIdx);
      return;
    }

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
    if (toolMode !== "stars" && stickers.length > 0) {
      setStickers((prev) => prev.slice(0, -1));
      return;
    }
    if (stars.length === 0) return;
    const lastIdx = stars.length - 1;
    setStars((prev) => prev.slice(0, -1));
    setLines((prev) => prev.filter((l) => l.from !== lastIdx && l.to !== lastIdx));
    setSelectedIdx(lastIdx > 0 ? lastIdx - 1 : null);
  }

  function handleClear() {
    setStars([]);
    setLines([]);
    setStickers([]);
    setSelectedIdx(null);
    setQuizActive(false);
    setMentorFeedback(null);
  }

  function handleLoadTemplate(tpl: TemplateDef) {
    setQuizActive(false);
    setStars(
      tpl.stars.map(([x, y], i) => ({
        x,
        y,
        color: STAR_COLORS[i % STAR_COLORS.length].hex,
        size: i % 2 === 0 ? 8.5 : 7,
      }))
    );
    setLines(tpl.lines.map(([from, to]) => ({ from, to })));
    setSelectedIdx(tpl.stars.length - 1);
    setName(tpl.defaultName);
    setMentorFeedback(null);
  }

  function handleRandomSky() {
    setQuizActive(false);
    const count = 6 + Math.floor(Math.random() * 4);
    const newStars: ConstellationStar[] = [];
    const newLines: ConstellationLine[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      newStars.push({
        x: Math.round(CANVAS_W / 2 + Math.cos(angle) * (110 + Math.random() * 170)),
        y: Math.round(CANVAS_H / 2 + Math.sin(angle) * (70 + Math.random() * 110)),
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
    const link = document.createElement("a");
    const slug =
      name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "constellation";
    link.href = makePosterDataUrl();
    link.download = `cosmic-thinkers-${slug}.png`;
    link.click();
  }

  function handleSaveToGallery(extraReply?: { reply: string; extraFact: string }) {
    if (stars.length === 0) {
      setError("Place at least 1 glowing star before saving!");
      return;
    }
    setError(null);
    const entry: SavedConstellation = {
      id: `${Date.now()}`,
      name: name.trim() || "Mystery Constellation",
      story: story.trim() || "A brand-new star pattern discovered in Star Studio!",
      stars,
      lines,
      previewUrl: makePosterDataUrl(),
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
      setError("Draw a few stars first so Captain Vega can admire your sky!");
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
          philosophyPrompt:
            "What story or legend explains how your constellation appeared in the night sky?",
          theory: `I invented a ${stars.length}-star constellation with ${lines.length} lines and ${stickers.length} cosmic nebula/planet stickers called "${name.trim() || "Mystery Star"}". My star legend is: ${story.trim() || "It watches over brave space explorers every night!"}`,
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
      const feedback = { reply: data.reply, extraFact: data.extraFact || "" };
      setMentorFeedback(feedback);
      handleSaveToGallery(feedback);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach Captain Vega.");
    } finally {
      setAskingMentor(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Enhanced Creative Space Game
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Constellation <span className="text-amber-300">Star Studio</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-300">
            Paint stars, glowing nebula clouds, and tiny ringed planets — watch real shooting stars streak past — or play the <strong className="text-cyan-200">Sky Quiz Challenge!</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={startSkyQuiz}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-400/25 transition hover:scale-105"
        >
          <Target className="h-5 w-5" />
          Sky Quiz Challenge! {quizStreak > 0 ? `🔥 ${quizStreak}` : ""}
        </button>
      </header>

      {/* Template Pills */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => handleLoadTemplate(tpl)}
            className="rounded-xl border border-cyan-400/35 bg-cyan-400/15 px-3.5 py-2 text-xs font-extrabold text-cyan-200 hover:bg-cyan-400/25"
          >
            {tpl.emoji} {tpl.label}
          </button>
        ))}
        <button
          type="button"
          onClick={handleRandomSky}
          className="inline-flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-400/25"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Surprise Sky!
        </button>
      </div>

      {/* Sky Quiz Panel when active */}
      {quizActive && quizTarget && (
        <div className="animate-bounce-in rounded-3xl border border-cyan-400/50 bg-gradient-to-r from-cyan-950/70 via-[#152049] to-emerald-950/60 p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                🎯 Guess This Constellation! {quizStreak > 0 ? `• Streak: ${quizStreak} 🔥` : ""}
              </p>
              <p className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                Clue: &ldquo;{quizTarget.clue}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuizActive(false)}
              className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/20"
            >
              Exit Quiz
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {quizOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleGuessQuiz(opt)}
                disabled={quizStatus !== "guessing"}
                className={`rounded-2xl border px-5 py-2.5 text-sm font-extrabold transition ${
                  quizStatus === "correct" && opt.id === quizTarget.id
                    ? "border-emerald-400 bg-emerald-400 text-slate-950"
                    : quizStatus === "wrong" && opt.id === quizTarget.id
                    ? "border-amber-400 bg-amber-400/30 text-amber-100"
                    : "border-white/20 bg-white/10 text-white hover:bg-cyan-400/25"
                }`}
              >
                {opt.emoji} {opt.label}
              </button>
            ))}

            {quizStatus !== "guessing" && (
              <button
                type="button"
                onClick={startSkyQuiz}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                {quizStatus === "correct" ? "Nailed it! Next Mystery!" : "Try Another One!"}
              </button>
            )}
          </div>
        </div>
      )}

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
          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#10183a]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Brush:
                </span>
                {[
                  { id: "stars", label: "⭐ Stars & Lines" },
                  { id: "nebula", label: "🌫️ Nebula Glow" },
                  { id: "planet", label: "🪐 Mini Planet" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setToolMode(m.id as ToolMode)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                      toolMode === m.id
                        ? "border-amber-300 bg-amber-400 text-slate-950"
                        : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Sky:
                </span>
                {[
                  { id: "milkyway", label: "Milky Way" },
                  { id: "aurora", label: "Aurora" },
                  { id: "midnight", label: "Midnight" },
                ].map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => setSkyTheme(sk.id as SkyTheme)}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold ${
                      skyTheme === sk.id
                        ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-200"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {sk.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Color:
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
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                    autoConnect
                      ? "border-cyan-400/50 bg-cyan-400/20 text-cyan-200"
                      : "border-white/15 bg-white/5 text-slate-300"
                  }`}
                >
                  Auto-Connect: {autoConnect ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNumbers((v) => !v)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                    showNumbers
                      ? "border-amber-400/50 bg-amber-400/20 text-amber-200"
                      : "border-white/15 bg-white/5 text-slate-300"
                  }`}
                >
                  # Labels: {showNumbers ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={stars.length === 0 && stickers.length === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-white/20 disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={stars.length === 0 && stickers.length === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-extrabold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
            </div>
          </div>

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
              <span>{stars.length} Stars</span>
              <span>{lines.length} Lines</span>
              <span>{stickers.length} Stickers</span>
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
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-base font-bold text-white focus:border-amber-400 focus:outline-none"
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
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-slate-950/70 p-3.5 text-sm font-semibold text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:scale-[1.01] disabled:opacity-45"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:scale-[1.01] disabled:opacity-45"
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-extrabold text-white hover:bg-white/20 disabled:opacity-45"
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
                className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 transition hover:border-amber-400/50"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuizActive(false);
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
                  }}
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
                    onClick={() => setSaved(deleteSavedConstellation(item.id).savedConstellations)}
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
