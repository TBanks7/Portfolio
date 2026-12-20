const fills = ["bg-main", "bg-accent", "bg-third", "bg-faint"];

export type BarRow = {
  name: string;
  bars: { value: number; label: string; colour: number; series?: string }[];
};

/** Horizontal bars, one or more per row, every bar labelled with its value. */
export function Bars({ rows, max }: { rows: BarRow[]; max: number }) {
  return (
    <ul className="space-y-5">
      {rows.map((r) => (
        <li key={r.name} className="sm:grid sm:grid-cols-[12rem_1fr] sm:items-center sm:gap-5">
          <span className="mb-1.5 block text-small sm:mb-0">{r.name}</span>
          <span className="block space-y-0.5">
            {r.bars.map((b, i) => (
              <span key={i} className="grid grid-cols-[1fr_3.5rem]">
                <span className="relative block h-6">
                  <span
                    className={`absolute inset-y-1 left-0 min-w-0.5 rounded-r ${fills[b.colour]}`}
                    style={{ width: `${(b.value / max) * 100}%` }}
                  />
                  <span
                    className="absolute inset-y-0 pl-2.5 text-small leading-6 whitespace-nowrap"
                    style={{ left: `${(b.value / max) * 100}%` }}
                  >
                    {b.series && <span className="sr-only">{b.series}: </span>}
                    {b.label}
                  </span>
                </span>
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Vertical columns for ordered categories. */
export function Columns({
  cols,
  height = 240,
  axis,
}: {
  cols: { name: string; value: number; label: string; colour: number }[];
  height?: number;
  axis: string;
}) {
  const max = Math.max(...cols.map((c) => c.value));
  return (
    <div className="max-w-3xl">
      <ul className="flex items-end gap-1 border-b border-line sm:gap-3" style={{ height }}>
        {cols.map((c) => (
          <li key={c.name} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-xs sm:text-small">
              <span className="sr-only">
                {axis} {c.name}:{" "}
              </span>
              {c.label}
            </span>
            <span
              className={`w-full max-w-6 rounded-t ${fills[c.colour]}`}
              style={{ height: `${(c.value / max) * 86}%` }}
            />
          </li>
        ))}
      </ul>
      <div className="flex gap-1 pt-2 text-small text-soft sm:gap-3" aria-hidden="true">
        {cols.map((c) => (
          <span key={c.name} className="min-w-0 flex-1 text-center">
            {c.name}
          </span>
        ))}
      </div>
      <p className="mt-1 text-center text-small text-soft" aria-hidden="true">
        {axis}
      </p>
    </div>
  );
}
