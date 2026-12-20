"use client";

import { useId, useState } from "react";
import { fillVar, nearestTo, Tip, useWidth } from "@/components/charts/parts";

export type Point = { x: number; y: number; c: number; name: string; lines: string[] };
type Axis = { label: string; ticks: { v: number; t: string }[]; min: number; max: number; log?: boolean };

const scaler = (a: Axis, from: number, to: number) => {
  const f = a.log ? Math.log10 : (v: number) => v;
  // Rounded, because Math.log10 can differ in the last digit between server and browser.
  return (v: number) => Math.round(10 * (from + ((f(v) - f(a.min)) / (f(a.max) - f(a.min))) * (to - from))) / 10;
};

/** Scatter plot with nearest-point hover, tap, and a search box for keyboard users. */
export function Scatter({
  points,
  x,
  y,
  search,
  summary,
}: {
  points: Point[];
  x: Axis;
  y: Axis;
  search: string;
  summary: string;
}) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const id = useId();

  const height = Math.max(360, Math.min(560, width * 0.58));
  const pad = { l: 56, r: 12, t: 34, b: 54 };
  const sx = scaler(x, pad.l, width - pad.r);
  const sy = scaler(y, height - pad.b, pad.t);
  const spots = points.map((p) => [sx(p.x), sy(p.y)] as [number, number]);

  const wanted = query.trim().toLowerCase();
  const found = wanted ? points.findIndex((p) => p.name.toLowerCase() === wanted) : -1;
  const shown = hover ?? (found >= 0 ? found : null);
  const point = shown === null ? null : points[shown];

  return (
    <div>
      <div className="mb-4 max-w-xs">
        <label htmlFor={id} className="text-small">
          {search}
        </label>
        <input
          id={id}
          list={`${id}-names`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          className="mt-1.5 block h-11 w-full rounded-lg border border-soft bg-raised px-3 text-[1rem]"
        />
        <datalist id={`${id}-names`}>
          {points.map((p, i) => (
            <option key={i} value={p.name} />
          ))}
        </datalist>
        <p className="mt-1.5 min-h-6 text-small text-soft" aria-live="polite">
          {found >= 0 && <span className="sr-only">{[points[found].name, ...points[found].lines].join(", ")}</span>}
          {found < 0 && wanted.length > 2 && "Pick a name from the list to find it."}
        </p>
      </div>

      <div ref={ref} className="relative">
        <svg
          width="100%"
          height={height}
          role="img"
          aria-label={summary}
          onPointerMove={(e) => setHover(nearestTo(e, spots, 34))}
          onPointerDown={(e) => setHover(nearestTo(e, spots, 34))}
          onPointerLeave={() => setHover(null)}
          className="block touch-pan-y"
        >
          {y.ticks.map((t) => (
            <g key={t.t}>
              <line x1={pad.l} x2={width - pad.r} y1={sy(t.v)} y2={sy(t.v)} stroke="var(--line)" />
              <text
                x={pad.l - 10}
                y={sy(t.v)}
                dy="0.35em"
                textAnchor="end"
                className="fill-soft text-[13px]"
              >
                {t.t}
              </text>
            </g>
          ))}
          {x.ticks.map((t) => (
            <text
              key={t.t}
              x={sx(t.v)}
              y={height - pad.b + 24}
              textAnchor="middle"
              className="fill-soft text-[13px]"
            >
              {t.t}
            </text>
          ))}
          <text x={0} y={14} className="fill-ink text-[14px]">
            {y.label}
          </text>
          <text x={width - pad.r} y={height - 6} textAnchor="end" className="fill-ink text-[14px]">
            {x.label}
          </text>
          <g opacity={point ? 0.4 : 1} className="transition-opacity duration-150">
            {points.map((p, i) => (
              <circle
                key={i}
                cx={spots[i][0]}
                cy={spots[i][1]}
                r={4.5}
                fill={fillVar[p.c]}
                stroke="var(--ground)"
                strokeWidth={1}
              />
            ))}
          </g>
          {point && shown !== null && (
            <circle
              cx={spots[shown][0]}
              cy={spots[shown][1]}
              r={8}
              fill={fillVar[point.c]}
              stroke="var(--ink)"
              strokeWidth={2}
            />
          )}
        </svg>
        {point && shown !== null && (
          <Tip x={spots[shown][0]} y={spots[shown][1]} width={width}>
            <p className="font-semibold">{point.name}</p>
            {point.lines.map((l) => (
              <p key={l} className="text-soft">
                {l}
              </p>
            ))}
          </Tip>
        )}
      </div>
    </div>
  );
}
