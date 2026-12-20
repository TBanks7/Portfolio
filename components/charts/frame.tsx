import { ColourKey } from "@/components/key";
import type { Key } from "@/lib/projects";

type Table = { head: string[]; rows: (string | number)[][] };

/** Title, colour key and a table version around every chart. */
export function Frame({
  title,
  note,
  items,
  table,
  children,
}: {
  title: string;
  note?: string;
  items?: Key[];
  table?: Table;
  children: React.ReactNode;
}) {
  return (
    <figure className="min-w-0">
      <figcaption>
        <h2 className="text-head font-medium">{title}</h2>
        {note && <p className="mt-2 max-w-[62ch] text-soft">{note}</p>}
        {items && (
          <div className="mt-4">
            <ColourKey items={items} />
          </div>
        )}
      </figcaption>
      <div className="mt-7">{children}</div>
      {table && (
        <details className="mt-5 text-small">
          <summary className="link w-fit cursor-pointer py-1.5">Show the numbers</summary>
          <div className="mt-3 max-h-96 overflow-auto" tabIndex={0} role="region" aria-label={`${title}, as a table`}>
            <DataTable {...table} />
          </div>
        </details>
      )}
    </figure>
  );
}

export function DataTable({ head, rows }: Table) {
  return (
    <table className="w-full max-w-3xl border-collapse text-left text-small tabular-nums">
      <thead>
        <tr>
          {head.map((h, i) => (
            <th
              key={h}
              scope="col"
              className={`sticky top-0 bg-ground py-2 font-semibold ${i ? "pl-5 text-right" : ""}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, j) => (
          <tr key={j} className="border-t border-line">
            {r.map((c, i) =>
              i ? (
                <td key={i} className="py-2 pl-5 text-right whitespace-nowrap">
                  {c}
                </td>
              ) : (
                <th key={i} scope="row" className="py-2 font-normal">
                  {c}
                </th>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
