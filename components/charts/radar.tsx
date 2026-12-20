type Metric = { name: string; martinelli: number; rashford: number; lo: number; hi: number };

const C = 300;

/** Splits a long label into the two most even lines. */
const wrap = (name: string) => {
  if (name.length <= 14) return [name];
  const words = name.split(" ");
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const widest = (lines: string[]) => Math.max(...lines.map((l) => l.length));
  return splits.reduce((a, b) => (widest(b) < widest(a) ? b : a));
};

/** Static radar. Exact values sit in the table beside it. Phones get a smaller web and larger labels. */
export function Radar({ metrics }: { metrics: Metric[] }) {
  return (
    <>
      <Web metrics={metrics} R={150} size={22} box="-30 110 660 380" className="sm:hidden" />
      <Web metrics={metrics} R={190} size={16} box="-30 60 660 480" className="hidden sm:block" />
    </>
  );
}

function Web({
  metrics,
  R,
  size,
  box,
  className,
}: {
  metrics: Metric[];
  R: number;
  size: number;
  box: string;
  className: string;
}) {
  const at = (i: number, k: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / metrics.length;
    return [Number((C + R * k * Math.cos(a)).toFixed(1)), Number((C + R * k * Math.sin(a)).toFixed(1))];
  };

  return (
    <svg
      viewBox={box}
      role="img"
      className={`w-full max-w-2xl ${className}`}
      aria-label="Radar of 11 statistics. Rashford leads on goals and expected goals. Martinelli leads on expected assists, progressive carries, progressive passes and passes received."
    >
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <circle key={k} cx={C} cy={C} r={R * k} fill="none" stroke="var(--line)" />
      ))}
      {metrics.map((m, i) => {
        const [x, y] = at(i, 1);
        const [tx, ty] = at(i, 1.1);
        const lines = wrap(m.name);
        const anchor = Math.abs(tx - C) < 20 ? "middle" : tx > C ? "start" : "end";
        return (
          <g key={m.name}>
            <line x1={C} y1={C} x2={x} y2={y} stroke="var(--line)" />
            <text textAnchor={anchor} className="fill-ink" fontSize={size}>
              {lines.map((l, j) => (
                <tspan key={j} x={tx} y={ty + 5 + (j - (lines.length - 1) / 2) * size * 1.1}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      {(["martinelli", "rashford"] as const).map((who) => {
        const colour = who === "rashford" ? "var(--dot-accent)" : "var(--dot-base)";
        const pts = metrics.map((m, i) => at(i, (m[who] - m.lo) / (m.hi - m.lo)));
        return (
          <g key={who}>
            <polygon
              points={pts.map((p) => p.join(",")).join(" ")}
              fill={colour}
              fillOpacity={0.1}
              stroke={colour}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {pts.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={4.5} fill={colour} stroke="var(--ground)" strokeWidth={1.5} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
