"use client";

import { useState } from "react";
import { fillVar, nearestTo, Tip, useWidth } from "@/components/charts/parts";

/** World map of clustered points: [lon, lat, cluster, mean °C, mm of rain a day]. */
export function DotMap({ points, names, summary }: { points: number[][]; names: string[]; summary: string }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const height = width * 0.47;
  const r = Math.max(2.2, width / 165);
  const spots = points.map(
    ([lon, lat]) => [r + ((lon + 180) / 360) * (width - 2 * r), ((86 - lat) / 144) * height] as [number, number],
  );
  const p = hover === null ? null : points[hover];

  return (
    <div ref={ref} className="relative aspect-100/47">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary}
        className="block size-full touch-pan-y"
        onPointerMove={(e) => setHover(nearestTo(e, spots, 24))}
        onPointerDown={(e) => setHover(nearestTo(e, spots, 24))}
        onPointerLeave={() => setHover(null)}
      >
        {points.map((q, i) => (
          <circle
            key={i}
            cx={spots[i][0]}
            cy={spots[i][1]}
            r={i === hover ? r * 1.6 : r}
            fill={fillVar[q[2]]}
            stroke={i === hover ? "var(--ink)" : "none"}
            strokeWidth={2}
          />
        ))}
      </svg>
      {p && hover !== null && (
        <Tip x={spots[hover][0]} y={spots[hover][1]} width={width}>
          <p className="font-semibold">{names[p[2]]}</p>
          <p className="text-soft">
            {Math.abs(p[1]).toFixed(0)}°{p[1] < 0 ? "S" : "N"}, {Math.abs(p[0]).toFixed(0)}°{p[0] < 0 ? "W" : "E"}
          </p>
          <p className="text-soft">{p[3]}°C on average</p>
          <p className="text-soft">{p[4]} mm of rain a day</p>
        </Tip>
      )}
    </div>
  );
}
