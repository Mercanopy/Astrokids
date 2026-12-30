"use client";

import { useState } from "react";
import { Award, Download, Printer, Trophy, X } from "lucide-react";
import type { LevelStatus } from "@/lib/types";
import { setExplorerName } from "@/lib/storage";

interface CertificateModalProps {
  status: LevelStatus;
  explorerName: string;
  onNameChange: (name: string) => void;
  onClose: () => void;
}

export function CertificateModal({
  status,
  explorerName,
  onNameChange,
  onClose,
}: CertificateModalProps) {
  const [nameInput, setNameInput] = useState(explorerName);
  const { level, avgAccuracy, hasTrophy95 } = status;

  function handleSaveName(val: string) {
    setNameInput(val);
    onNameChange(val);
    setExplorerName(val);
  }

  function handleDownloadPng() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 820;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Deep space background
    const bg = ctx.createLinearGradient(0, 0, 1200, 820);
    bg.addColorStop(0, "#0b112c");
    bg.addColorStop(0.5, "#151f4a");
    bg.addColorStop(1, "#0b1630");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 820);

    // Stars
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc((i * 173) % 1200, (i * 97) % 820, (i % 3) + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gold border
    ctx.strokeStyle = hasTrophy95 ? "#FDE047" : "#38BDF8";
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, 1128, 748);
    ctx.strokeStyle = "rgba(251,191,36,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 1088, 708);

    ctx.textAlign = "center";
    ctx.fillStyle = "#67E8F9";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("COSMIC THINKERS SPACE ACADEMY", 600, 135);

    ctx.fillStyle = "#FDE047";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(
      hasTrophy95 ? "🏆 GRAND HONOR CERTIFICATE 🏆" : "OFFICIAL ACHIEVEMENT CERTIFICATE",
      600,
      215
    );

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "28px sans-serif";
    ctx.fillText("This proudly certifies that", 600, 305);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 66px sans-serif";
    ctx.fillText(nameInput.trim() || "Junior Explorer", 600, 395);

    ctx.fillStyle = "#34D399";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(level.certificateTitle, 600, 475);

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "26px sans-serif";
    ctx.fillText(`Completed: ${level.title}`, 600, 535);
    ctx.fillText(
      `Medal Earned: ${level.medalName}  •  Quiz Accuracy: ${avgAccuracy}%`,
      600,
      585
    );

    if (hasTrophy95) {
      ctx.fillStyle = "#FDE047";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(
        "★ AWARDED 95%+ SUPERNOVA HONORS TROPHY! ★",
        600,
        645
      );
    }

    ctx.fillStyle = "#94A3B8";
    ctx.font = "22px sans-serif";
    ctx.fillText(
      `Signed by Captain Vega, Chief Astronomer  •  ${new Date().toLocaleDateString()}`,
      600,
      718
    );

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `cosmic-thinkers-level-${level.id}-certificate.png`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-4 border-amber-400/70 bg-gradient-to-br from-[#121c44] via-[#172152] to-[#0f1838] p-6 shadow-2xl sm:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-slate-200 hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-cyan-300">
            Cosmic Thinkers Space Academy
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/20 text-4xl ring-4 ring-amber-400/50">
              {level.medalEmoji}
            </span>
            {hasTrophy95 && (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400/25 text-yellow-300 ring-4 ring-yellow-300">
                <Trophy className="h-9 w-9" />
              </span>
            )}
          </div>

          <h2 className="font-display mt-4 text-3xl font-bold text-amber-300 sm:text-4xl">
            {level.certificateTitle}
          </h2>
          <p className="mt-1 text-sm font-bold text-emerald-300">
            {level.medalName} • Accuracy: {avgAccuracy}%
          </p>

          {hasTrophy95 && (
            <div className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full bg-yellow-400 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-lg">
              <Trophy className="h-3.5 w-3.5" />
              95%+ Supernova Honors Trophy!
            </div>
          )}

          <div className="mt-6">
            <label
              htmlFor="explorer-name-cert"
              className="text-xs font-bold uppercase tracking-wider text-slate-300"
            >
              Awarded To (Edit Your Name)
            </label>
            <input
              id="explorer-name-cert"
              type="text"
              maxLength={36}
              value={nameInput}
              onChange={(e) => handleSaveName(e.target.value)}
              className="font-display mt-1.5 w-full rounded-2xl border border-amber-400/40 bg-slate-950/60 px-4 py-3 text-center text-2xl font-bold text-white focus:border-amber-300 focus:outline-none"
            />
          </div>

          <p className="mt-4 text-sm text-slate-300">
            For bravely exploring <span className="font-bold text-white">{level.title}</span>, busting space myths, sharing thoughtful reflections, and earning your wings!
          </p>
          <p className="mt-2 text-xs font-bold text-cyan-200">
            Signed: Captain Vega, Chief Astronomer • {new Date().toLocaleDateString()}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg hover:scale-105"
            >
              <Download className="h-4 w-4" />
              Download Certificate (PNG)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
          </div>

          <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-slate-400">
            <Award className="h-3.5 w-3.5 text-amber-300" />
            Score 95%+ average in any level to stamp the Golden Supernova Trophy on its certificate!
          </p>
        </div>
      </div>
    </div>
  );
}
