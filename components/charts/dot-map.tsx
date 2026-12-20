"use client";

import { useState } from "react";
import { fillVar, nearestTo, Tip, useWidth } from "@/components/charts/parts";

const WEST = 2.5;
const NORTH = 14;
const COLS = 21;
const ROWS = 21;
/** Width of a grid cell against its height: 0.625 by 0.5 degrees, at 9 degrees north. */
const SHAPE = 1.235;

const cities = [
  { name: "Lagos", lon: 3.38, lat: 6.52 },
  { name: "Port Harcourt", lon: 7.03, lat: 4.82 },
  { name: "Abuja", lon: 7.49, lat: 9.06 },
  { name: "Kano", lon: 8.52, lat: 12.0, left: true },
  { name: "Maiduguri", lon: 13.15, lat: 11.83, left: true },
];

/**
 * Nigeria on NASA's grid. Each point is [lon, lat, group, mean °C, mm of rain a year, dry months].
 * Sea cells stop after the group.
 */
export function DotMap({ points, names, summary }: { points: number[][]; names: string[]; summary: string }) {
  const [ref, width] = useWidth(768);
  const [hover, setHover] = useState<number | null>(null);
  const col = width / COLS;
  const row = col / SHAPE;
  const r = row * 0.4;
  const at = (lon: number, lat: number): [number, number] => [
    Math.round(10 * ((lon - WEST) / 0.625 + 0.5) * col) / 10,
    Math.round(10 * ((NORTH - lat) / 0.5 + 0.5) * row) / 10,
  ];
  const spots = points.map(([lon, lat]) => at(lon, lat));
  const p = hover === null || points[hover].length < 6 ? null : points[hover];

  return (
    <div ref={ref} className="relative max-w-3xl" style={{ aspectRatio: (COLS * SHAPE) / ROWS }}>
      <svg
        viewBox={`0 0 ${width} ${(row * ROWS).toFixed(1)}`}
        role="img"
        aria-label={summary}
        className="block size-full touch-pan-y"
        onPointerMove={(e) => setHover(nearestTo(e, spots, 30))}
        onPointerDown={(e) => setHover(nearestTo(e, spots, 30))}
        onPointerLeave={() => setHover(null)}
      >
        {points.map((q, i) => (
          <circle
            key={i}
            cx={spots[i][0]}
            cy={spots[i][1]}
            r={p && i === hover ? r * 1.35 : r}
            fill={fillVar[q[2]]}
            stroke={p && i === hover ? "var(--ink)" : "none"}
            strokeWidth={2}
          />
        ))}
      </svg>
      {cities.map((c) => {
        const [x, y] = at(c.lon, c.lat);
        return (
          <span
            key={c.name}
            aria-hidden="true"
            className={`pointer-events-none absolute flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-ground px-1.5 text-[0.8125rem] leading-5 font-semibold ${c.left ? "-translate-x-full flex-row-reverse" : ""}`}
            style={{ left: `${(100 * (x + (c.left ? 10 : -10))) / width}%`, top: `${(100 * y) / (row * ROWS)}%` }}
          >
            <span className="size-2 rounded-full bg-ink" />
            {c.name}
          </span>
        );
      })}
      {p && hover !== null && (
        <Tip x={spots[hover][0]} y={spots[hover][1]} width={width}>
          <p className="font-semibold">{names[p[2]]}</p>
          <p className="text-soft">
            {p[1].toFixed(1)}°N, {p[0].toFixed(1)}°E
          </p>
          <p className="text-soft">{p[4].toLocaleString("en-CA")} mm of rain a year</p>
          <p className="text-soft">{p[5]} dry months</p>
          <p className="text-soft">{p[3].toFixed(1)}°C on average</p>
        </Tip>
      )}
    </div>
  );
}
