"use client";

import { useState } from "react";
import { Tip, useWidth } from "@/components/charts/parts";

type Month = { i: number; sales: number; budget: number };

const names = "January February March April May June July August September October November December".split(" ");
const title = (i: number) => `${names[i % 12]}, year ${i < 12 ? "one" : "two"}`;
const money = (v: number) => `$${(v / 1e6).toFixed(2)}M`;
const clamp = (i: number) => Math.min(23, Math.max(0, i));

/** Monthly sales and budget on one axis, with a crosshair for pointer and arrow keys. */
export function SalesLines({ months }: { months: Month[] }) {
  const [ref, width] = useWidth();
  const [at, setAt] = useState<number | null>(null);
  const height = 380;
  const pad = { l: 56, r: 64, t: 16, b: 40 };
  const sx = (i: number) => pad.l + (i / 23) * (width - pad.l - pad.r);
  const sy = (v: number) => height - pad.b - (v / 2e6) * (height - pad.b - pad.t);
  const path = (k: "sales" | "budget") =>
    months.map((m, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)} ${sy(m[k]).toFixed(1)}`).join("");
  const last = months[23];

  return (
    <div ref={ref} className="relative">
      <svg
        width="100%"
        height={height}
        role="img"
        tabIndex={0}
        className="block touch-pan-y"
        aria-label="Monthly sales against budget over two years. Sales stay under budget for all of year one, then meet it in 8 of 12 months in year two. Use the arrow keys to read each month."
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setAt(clamp(Math.round(((e.clientX - box.left - pad.l) / (width - pad.l - pad.r)) * 23)));
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          setAt((v) => (v === null ? 0 : clamp(v + step)));
        }}
      >
        {[0, 0.5, 1, 1.5, 2].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={sy(t * 1e6)} y2={sy(t * 1e6)} stroke="var(--line)" />
            <text
              x={pad.l - 8}
              y={sy(t * 1e6)}
              dy="0.35em"
              textAnchor="end"
              className="fill-soft text-[13px]"
            >
              {t ? `$${t}M` : "0"}
            </text>
          </g>
        ))}
        {[0, 12].map((i) => (
          <text key={i} x={sx(i)} y={height - 14} className="fill-soft text-[13px]">
            {i ? "Year two" : "Year one"}
          </text>
        ))}
        {at !== null && <line x1={sx(at)} x2={sx(at)} y1={pad.t} y2={height - pad.b} stroke="var(--ink-soft)" />}
        <path d={path("budget")} fill="none" stroke="var(--dot-accent)" strokeWidth={2} strokeLinejoin="round" />
        <path d={path("sales")} fill="none" stroke="var(--dot-base)" strokeWidth={2} strokeLinejoin="round" />
        <text x={sx(23) + 10} y={sy(last.budget)} dy="0.2em" className="fill-ink text-[14px]">
          Budget
        </text>
        <text x={sx(23) + 10} y={sy(last.sales)} dy="0.7em" className="fill-ink text-[14px]">
          Sales
        </text>
        {at !== null &&
          (["budget", "sales"] as const).map((k) => (
            <circle
              key={k}
              cx={sx(at)}
              cy={sy(months[at][k])}
              r={5}
              fill={k === "sales" ? "var(--dot-base)" : "var(--dot-accent)"}
              stroke="var(--ground)"
              strokeWidth={2}
            />
          ))}
      </svg>
      <div aria-live="polite">
        {at !== null && (
          <Tip x={sx(at)} y={height * 0.72} width={width}>
            <p className="font-semibold">{title(at)}</p>
            <p className="text-soft">Sales {money(months[at].sales)}</p>
            <p className="text-soft">Budget {money(months[at].budget)}</p>
          </Tip>
        )}
      </div>
    </div>
  );
}
