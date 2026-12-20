import type { Key } from "@/lib/projects";

const fills = ["bg-main", "bg-accent", "bg-third", "bg-faint", "bg-fourth", "bg-fifth"];

/** `compact` keeps the key on one line, so the pinned field on phones never changes height. */
export function ColourKey({ items, compact = false }: { items: Key[]; compact?: boolean }) {
  return (
    <ul
      className={`flex ${compact ? `leading-5 whitespace-nowrap ${items.length > 3 ? "gap-x-1.5 text-[clamp(0.625rem,3.1vw,0.8125rem)]" : "gap-x-2.5 text-[clamp(0.625rem,3.3vw,0.8125rem)]"}` : "flex-wrap gap-x-5 gap-y-1 text-small"}`}
    >
      {items.map((k) => (
        <li key={k.label} className={`flex items-center ${compact ? "gap-1" : "gap-2"}`}>
          <span className={`shrink-0 rounded-full ${compact ? "size-2" : "size-2.5"} ${fills[k.colour]}`} aria-hidden="true" />
          {k.label}
        </li>
      ))}
    </ul>
  );
}
