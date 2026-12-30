"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import type { CompositionLayer } from "@/lib/types";

interface PlanetCompositionProps {
  planetName: string;
  layers: CompositionLayer[];
}

export function PlanetComposition({
  planetName,
  layers,
}: PlanetCompositionProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);

  // Render outer → inner so concentric circles nest properly
  const outerToInner = [...layers].sort((a, b) => b.radiusRatio - a.radiusRatio);
  const active = layers[activeIdx] ?? layers[0];

  return (
    <section className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#162049]/95 via-[#10183a]/95 to-[#152447]/95 p-5 shadow-2xl sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
          <Layers className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Inside {planetName}: Whole-Planet Composition
          </h2>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Not just the surface — click any layer to peek inside!
          </p>
        </div>
      </div>

      <div className="grid items-center gap-6 md:grid-cols-12">
        {/* Animated Cutaway Sphere */}
        <div className="flex justify-center md:col-span-5">
          <svg viewBox="0 0 220 220" className="h-52 w-52 sm:h-60 sm:w-60">
            <defs>
              <radialGradient id="layerShade" cx="35%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0.48" />
              </radialGradient>
            </defs>
            {outerToInner.map((layer) => {
              const origIdx = layers.indexOf(layer);
              const isSelected = origIdx === activeIdx;
              const r = 92 * layer.radiusRatio;
              return (
                <circle
                  key={layer.name}
                  cx="110"
                  cy="110"
                  r={r}
                  fill={layer.color}
                  stroke={isSelected ? "#FFFFFF" : "rgba(15,23,42,0.55)"}
                  strokeWidth={isSelected ? 4 : 2}
                  className="cursor-pointer transition-all duration-300"
                  onClick={() => setActiveIdx(origIdx)}
                />
              );
            })}
            <circle cx="110" cy="110" r="92" fill="url(#layerShade)" className="pointer-events-none" />
            <text
              x="110"
              y="214"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="11"
              fontWeight="700"
            >
              Core → Mantle → Surface / Sky
            </text>
          </svg>
        </div>

        {/* Layer Cards & Stacked Percentage Bar */}
        <div className="space-y-4 md:col-span-7">
          <div className="flex h-6 w-full overflow-hidden rounded-full border border-white/15 bg-slate-950/60">
            {layers.map((layer, idx) => (
              <button
                key={layer.name}
                type="button"
                title={`${layer.name}: ${layer.percentage}%`}
                onClick={() => setActiveIdx(idx)}
                style={{
                  width: `${layer.percentage}%`,
                  backgroundColor: layer.color,
                }}
                className={`h-full transition-opacity ${
                  idx === activeIdx ? "opacity-100" : "opacity-65 hover:opacity-90"
                }`}
              />
            ))}
          </div>

          <div className="space-y-2.5">
            {layers.map((layer, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={layer.name}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? "border-white/50 bg-white/15 shadow-lg"
                      : "border-white/10 bg-slate-950/45 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: layer.color }}
                      className="h-5 w-5 shrink-0 rounded-full ring-2 ring-white/40"
                    />
                    <div>
                      <p className="font-display text-base font-bold text-white">
                        {layer.name}
                      </p>
                      <p className="text-xs font-semibold text-slate-300">
                        {layer.material}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-950/70 px-3 py-1 text-sm font-extrabold text-amber-300">
                    ~{layer.percentage}%
                  </span>
                </button>
              );
            })}
          </div>

          {active && (
            <p className="text-xs font-bold text-cyan-200">
              Selected Layer: <span className="text-white">{active.name}</span> —{" "}
              {active.material}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
