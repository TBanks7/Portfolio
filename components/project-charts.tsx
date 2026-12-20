import { Bars, Columns } from "@/components/charts/bars";
import { DotMap } from "@/components/charts/dot-map";
import { DataTable, Frame } from "@/components/charts/frame";
import { Radar } from "@/components/charts/radar";
import { SalesLines } from "@/components/charts/sales-lines";
import { Scatter } from "@/components/charts/scatter";
import { DotField } from "@/components/dot-field";
import data from "@/data/charts.json";
import { bySlug, type Slug } from "@/lib/projects";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const int = (v: number) => v.toLocaleString("en-CA");
const ticks = (values: number[], unit = (v: number) => String(v)) => values.map((v) => ({ v, t: unit(v) }));

// Rows arrive from JSON as [text, text, text, number, ...].
type PlayerRow = [string, string, string, number, number, number];
type PersonRow = [string, number, number, string, number];

/** Frame that reuses the dot caption and colour key from the home page. */
function FieldFrame({ slug, title, children }: { slug: Slug; title: string; children?: React.ReactNode }) {
  const { dot, key } = bySlug[slug];
  return (
    <Frame title={title} note={dot} items={key}>
      {children ?? (
        <div className="max-w-3xl">
          <DotField slug={slug} intro />
        </div>
      )}
    </Frame>
  );
}

const charts: Record<Slug, { main: () => React.ReactNode; second?: () => React.ReactNode }> = {
  "credit-card-fraud": {
    main: () => <FieldFrame slug="credit-card-fraud" title="What one in 579 looks like" />,
    second: () => {
      const rows = data["credit-card-fraud"].detectors;
      return (
        <Frame
          title="How four detectors did"
          note="Precision is the share of alerts that were really fraud. Recall is the share of all fraud that was caught. A useful detector needs both."
          items={[
            { colour: 0, label: "Precision" },
            { colour: 1, label: "Recall" },
          ]}
          table={{
            head: ["Detector", "Precision", "Recall", "F1"],
            rows: rows.map((r) => [r.name, r.precision.toFixed(2), r.recall.toFixed(2), r.f1.toFixed(2)]),
          }}
        >
          <Bars
            max={1}
            rows={rows.map((r) => ({
              name: r.name,
              bars: [
                { value: r.precision, label: pct(r.precision), colour: 0, series: "Precision" },
                { value: r.recall, label: pct(r.recall), colour: 1, series: "Recall" },
              ],
            }))}
          />
        </Frame>
      );
    },
  },

  "climate-clustering": {
    main: () => {
      const { clusters, points } = data["climate-clustering"];
      const names = clusters.reduce<string[]>((all, c) => ((all[c.colour] = c.name), all), []);
      return (
        <div className="space-y-12">
          <Frame
            title="Nigeria, sorted by weather alone"
            note="Each dot is one NASA grid cell, about 55 by 70 km. Grey dots are sea, which was left out."
            items={bySlug["climate-clustering"].key}
          >
            <DotMap
              points={points}
              names={names}
              summary="Map of 408 land cells covering Nigeria and its borders, in five groups. From south to north: the wet south with Lagos and Port Harcourt, the middle belt with Abuja, the savanna with Kano, and the Sahel with Maiduguri. The uplands sit in the south-east, beside Cameroon."
            />
          </Frame>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Average climate of each group">
            <DataTable
              head={["Group average", "Rain a year", "Dry months", "Humidity", "Temperature", "Seasonal swing", "Cells"]}
              rows={bySlug["climate-clustering"].key.map(({ colour }) => clusters.find((c) => c.colour === colour)!).map((c) => [
                c.name,
                `${int(Math.round(c.precip_total))} mm`,
                c.dry_months.toFixed(1),
                `${Math.round(c.rh2m_mean)}%`,
                `${c.t2m_mean.toFixed(1)}°C`,
                `${c.t2m_annual_range.toFixed(1)}°C`,
                c.cells,
              ])}
            />
          </div>
        </div>
      );
    },
    second: () => (
      <Frame
        title="Choosing the number of groups"
        note="Silhouette score for each number of groups. Higher means the groups are more clearly separated. Five is the choice shown on this page."
      >
        <Columns
          axis="Number of groups"
          cols={data["climate-clustering"].silhouette.map((s) => ({
            name: String(s.k),
            value: s.score,
            label: s.score.toFixed(2),
            colour: s.k === 5 ? 0 : 3,
          }))}
        />
      </Frame>
    ),
  },

  footystats: {
    main: () => (
      <FieldFrame slug="footystats" title="Finishers go right, dribblers go up">
        <Scatter
          search="Find a player"
          summary="Scatter plot of expected goals against progressive carries for 579 players. Harry Kane has the most expected goals and Khvicha Kvaratskhelia the most progressive carries."
          points={(data.footystats.points as PlayerRow[]).map(([name, squad, pos, xg, carries, c]) => ({
            name,
            x: xg,
            y: carries,
            c,
            lines: [`${pos}, ${squad}`, `${xg.toFixed(1)} expected goals`, `${carries} progressive carries`],
          }))}
          x={{ label: "Expected goals", min: 0, max: 32, ticks: ticks([0, 10, 20, 30]) }}
          y={{ label: "Progressive carries", min: 0, max: 200, ticks: ticks([0, 50, 100, 150, 200]) }}
        />
      </FieldFrame>
    ),
  },

  ecovision: {
    main: () => <FieldFrame slug="ecovision" title="What the model was built from" />,
    second: () => (
      <Frame title="Training photos in each bin">
        <Bars
          max={2000}
          rows={data.ecovision.images.map((b) => ({
            name: b.name,
            bars: [{ value: b.count, label: int(b.count), colour: b.name === "Waste" ? 1 : 0 }],
          }))}
        />
      </Frame>
    ),
  },

  "player-radar": {
    main: () => {
      const { metrics } = data["player-radar"];
      return (
        <Frame title="Similar goals, different game" items={bySlug["player-radar"].key}>
          <div className="grid items-center gap-8 lg:grid-cols-[3fr_2fr]">
            <Radar metrics={metrics} />
            <DataTable
              head={["2022-23", "Martinelli", "Rashford"]}
              rows={metrics.map((m) => {
                const digits = m.name.includes("per 90") ? 2 : m.name.startsWith("Expected") ? 1 : 0;
                return [m.name, m.martinelli.toFixed(digits), m.rashford.toFixed(digits)];
              })}
            />
          </div>
        </Frame>
      );
    },
  },

  "sales-dashboard": {
    main: () => {
      const { months } = data["sales-dashboard"];
      return (
        <Frame
          title="Sales against budget, month by month"
          items={[
            { colour: 0, label: "Sales" },
            { colour: 1, label: "Budget" },
          ]}
          table={{
            head: ["Month", "Sales", "Budget", "Difference"],
            rows: months.map((m) => [
              `Year ${m.i < 12 ? 1 : 2}, month ${(m.i % 12) + 1}`,
              `$${int(m.sales)}`,
              `$${int(m.budget)}`,
              `${m.sales < m.budget ? "−" : "+"}$${int(Math.abs(m.sales - m.budget))}`,
            ]),
          }}
        >
          <SalesLines months={months} />
        </Frame>
      );
    },
    second: () => {
      const { categories } = data["sales-dashboard"];
      return (
        <Frame title="Sales by category" note="Two years combined.">
          <Bars
            max={categories[0].sales}
            rows={categories.map((c) => ({
              name: c.name,
              bars: [{ value: c.sales, label: `$${(c.sales / 1e6).toFixed(1)}M`, colour: 0 }],
            }))}
          />
        </Frame>
      );
    },
  },

  "british-airways-reviews": {
    main: () => (
      <Frame title="Most people who wrote in were unhappy" note="Number of reviews at each overall rating.">
        <Columns
          axis="Overall rating out of 10"
          height={320}
          cols={data["british-airways-reviews"].ratings.map((v, i) => ({
            name: String(i + 1),
            value: v,
            label: String(v),
            colour: i ? 0 : 1,
          }))}
        />
      </Frame>
    ),
    second: () => {
      const { aspects } = data["british-airways-reviews"];
      return (
        <Frame
          title="Blank answers were dragging the scores down"
          note="Average score out of 5, before and after removing reviews that left the question blank."
          items={[
            { colour: 3, label: "Blanks counted as −1" },
            { colour: 0, label: "Blanks removed" },
          ]}
          table={{
            head: ["Area", "With blanks", "Without blanks", "Blank answers"],
            rows: aspects.map((a) => [a.name, a.raw.toFixed(2), a.clean.toFixed(2), a.missing]),
          }}
        >
          <Bars
            max={5}
            rows={aspects.map((a) => ({
              name: a.name,
              bars: [
                { value: a.raw, label: a.raw.toFixed(1), colour: 3, series: "With blanks" },
                { value: a.clean, label: a.clean.toFixed(1), colour: 0, series: "Without blanks" },
              ],
            }))}
          />
        </Frame>
      );
    },
  },

  "billionaire-wealth": {
    main: () => (
      <FieldFrame slug="billionaire-wealth" title="Fortune against age">
        <Scatter
          search="Find a person"
          summary="Scatter plot of age against wealth for the 579 richest people in 2023. Most are between 50 and 85 with less than 20 billion dollars, and age shows no clear link to wealth."
          points={(data["billionaire-wealth"].points as PersonRow[]).map(([name, age, worth, industry, c]) => ({
            name,
            x: age,
            y: worth,
            c,
            lines: [`$${worth} billion`, `Aged ${age}`, industry],
          }))}
          x={{ label: "Age", min: 24, max: 102, ticks: ticks([30, 40, 50, 60, 70, 80, 90, 100]) }}
          y={{
            label: "Fortune",
            min: 4,
            max: 250,
            log: true,
            ticks: ticks([5, 10, 20, 50, 100, 200], (v) => `$${v}B`),
          }}
        />
      </FieldFrame>
    ),
    second: () => {
      const { industries } = data["billionaire-wealth"];
      return (
        <Frame
          title="Total wealth by industry"
          note="The ten largest industries, across all 2,591 people."
          table={{
            head: ["Industry", "Total", "People"],
            rows: industries.map((i) => [i.name, `$${i.total.toFixed(2)}T`, i.people]),
          }}
        >
          <Bars
            max={2}
            rows={industries.map((i) => ({
              name: i.name,
              bars: [{ value: i.total, label: `$${i.total.toFixed(2)}T`, colour: 0 }],
            }))}
          />
        </Frame>
      );
    },
  },

  "gym-database": {
    main: () => <FieldFrame slug="gym-database" title="The whole schema, in dots" />,
    second: () => <Schema />,
  },
};

const tableName = (t: string) => t.replace(/(?<!^)([A-Z])/g, " $1").replace(/ \w/g, (m) => m.toLowerCase());

function Schema() {
  const { tables, links } = data["gym-database"];
  return (
    <Frame title="Columns in each table">
      <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => (
          <li key={t.name}>
            <h3 className="font-semibold">{tableName(t.name)}</h3>
            <ul className="mt-2 space-y-1 text-small">
              {t.columns.map((c) => {
                const link = links.find((l) => l.from === t.name && l.column === c.name);
                return (
                  <li key={c.name} className="flex items-baseline gap-2">
                    <span
                      className={`size-2 shrink-0 rounded-full ${link ? "bg-accent" : "bg-main"}`}
                      aria-hidden="true"
                    />
                    <span>
                      {c.name}
                      {c.key === "pk" && <span className="text-soft"> (primary key)</span>}
                      {link && <span className="text-soft"> (links to {tableName(link.to)})</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export const MainChart = ({ slug }: { slug: Slug }) => charts[slug].main();
export const SecondChart = ({ slug }: { slug: Slug }) => charts[slug].second?.() ?? null;
