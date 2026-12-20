"use client";

import { useEffect, useRef, useState } from "react";

export const fillVar = ["var(--dot-base)", "var(--dot-accent)", "var(--dot-third)", "var(--dot-faint)", "var(--dot-fourth)", "var(--dot-fifth)"];

/** Width of the element, so charts are drawn at true size and their text never scales. */
export function useWidth(initial = 900) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Index of the closest point to the pointer, or null when nothing is within reach. */
export function nearestTo(e: React.PointerEvent<SVGSVGElement>, spots: [number, number][], reach: number) {
  const box = e.currentTarget.getBoundingClientRect();
  let best: number | null = null;
  let dist = reach * reach;
  spots.forEach(([x, y], i) => {
    const d = (x - e.clientX + box.left) ** 2 + (y - e.clientY + box.top) ** 2;
    if (d < dist) {
      best = i;
      dist = d;
    }
  });
  return best;
}

export function Tip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  const left = x > width / 2;
  return (
    <div
      className="pointer-events-none absolute z-10 w-max max-w-60 rounded-lg bg-raised px-3 py-2 text-small shadow-[0_4px_20px_rgb(16_19_42/0.16)]"
      style={{ left: x + (left ? -14 : 14), top: y, transform: `translate(${left ? "-100%" : "0"}, -50%)` }}
    >
      {children}
    </div>
  );
}
