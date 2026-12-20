"use client";

import { useEffect, useRef } from "react";
import fields from "@/data/fields.json";
import type { Slug } from "@/lib/projects";

type Layout = {
  r: number;
  p: number[][];
  labels: { x: number; y: number; t: string; a: string }[];
};
type Dot = { x: number; y: number; r: number; c: number[] };

const layouts = fields as unknown as Record<Slug, Layout>;
const W = 1000;
const H = 800;
const MOVE = 650;
const STAGGER = 260;
const TOKENS = ["--dot-base", "--dot-accent", "--dot-third", "--dot-faint", "--dot-fourth", "--dot-fifth"];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function readColours(): number[][] {
  const style = getComputedStyle(document.documentElement);
  return TOKENS.map((t) => {
    const hex = style.getPropertyValue(t).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  });
}

/**
 * 579 dots that rearrange themselves into the layout for `slug`.
 * The canvas is decorative: every fact it shows is also written as text nearby.
 */
export function DotField({ slug, intro = false }: { slug: Slug; intro?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<{ go: (s: Slug) => void } | null>(null);
  const first = useRef({ slug, intro });

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let colours = readColours();
    let current = first.current.slug;
    let scale = 1;
    let frame = 0;

    const target = (s: Slug): Dot[] =>
      layouts[s].p.map(([x, y, c]) => ({ x, y, r: layouts[s].r, c: colours[c] }));

    let to = target(current);
    // The opening move: every payment looks genuine, then one gives itself away.
    const opening = first.current.intro && !still.matches;
    let from: Dot[] = to.map((d) => ({ ...d, r: opening ? 0 : d.r, c: opening ? colours[0] : d.c }));
    let now: Dot[] = from.map((d) => ({ ...d }));
    let reveal = opening;
    let start = performance.now();

    const draw = () => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const d of now) {
        if (d.r < 0.1) continue;
        ctx.fillStyle = `rgb(${d.c[0] | 0} ${d.c[1] | 0} ${d.c[2] | 0})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 6.2832);
        ctx.fill();
      }
    };

    const tick = (t: number) => {
      const age = t - start;
      let busy = false;
      for (let i = 0; i < now.length; i++) {
        const a = from[i];
        const b = to[i];
        const delay = (b.x / W) * STAGGER;
        const k = Math.min(1, Math.max(0, (age - delay) / MOVE));
        const e = ease(k);
        now[i].x = a.x + (b.x - a.x) * e;
        now[i].y = a.y + (b.y - a.y) * e;
        now[i].r = a.r + (b.r - a.r) * e;
        const ck = reveal ? Math.min(1, Math.max(0, (age - 1300) / 400)) : e;
        now[i].c = a.c.map((v, j) => v + (b.c[j] - v) * ck);
        if (k < 1 || ck < 1) busy = true;
      }
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (still.matches) {
        now = to.map((d) => ({ ...d }));
        draw();
        return;
      }
      start = performance.now();
      frame = requestAnimationFrame(tick);
    };

    engine.current = {
      go(s) {
        if (s === current) return;
        current = s;
        from = now.map((d) => ({ ...d }));
        to = target(s);
        reveal = false;
        run();
      },
    };

    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(width * ratio * (H / W));
      scale = el.width / W;
      draw();
    });
    resize.observe(el);

    const theme = new MutationObserver(() => {
      colours = readColours();
      from = now.map((d) => ({ ...d }));
      to = target(current);
      reveal = false;
      run();
    });
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    run();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    engine.current?.go(slug);
  }, [slug]);

  return (
    <div className="relative aspect-5/4 w-full @container" aria-hidden="true">
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      {layouts[slug].labels.map((l) => (
        <span
          key={slug + l.t}
          className="field-label"
          style={
            {
              left: `${l.x / 10}%`,
              top: `${l.y / 8}%`,
              "--tx": l.a === "middle" ? "-50%" : l.a === "end" ? "-100%" : "0",
            } as React.CSSProperties
          }
        >
          {l.t}
        </span>
      ))}
    </div>
  );
}
