"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DotField } from "@/components/dot-field";
import { ColourKey } from "@/components/key";
import { bySlug, projects, type Slug } from "@/lib/projects";

/** The project list and the dot field it controls. */
export function ProjectIndex({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<Slug>(projects[0].slug);
  const list = useRef<HTMLUListElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const project = bySlug[active];

  // On narrow screens there is no hover, so the row under the field is the active one.
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1023px)");
    let queued = false;
    const pick = () => {
      queued = false;
      if (!narrow.matches || !list.current || !stage.current) return;
      // Switch just before the previous title slides under the field.
      const line = stage.current.getBoundingClientRect().bottom + 130;
      let hit = projects[0].slug;
      for (const row of list.current.children) {
        if (row.getBoundingClientRect().top <= line) hit = (row as HTMLElement).dataset.slug as Slug;
      }
      setActive(hit);
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="wrap lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(2rem,5vw,5rem)]">
      <div className="lg:col-start-1 lg:row-start-1">{children}</div>

      <div
        ref={stage}
        className="sticky top-0 z-10 -mx-5 bg-ground px-5 pt-3 pb-3 lg:static lg:mx-0 lg:p-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
      >
        <div className="mx-auto max-w-[min(100%,56svh)] lg:sticky lg:top-8 lg:max-w-[min(100%,88svh)]">
          <DotField slug={active} intro />
          <div className="mt-2 lg:hidden">
            <ColourKey items={project.key} compact />
          </div>
          <div className="mt-4 hidden min-h-40 lg:block">
            <p className="max-w-[46ch] text-lead">{project.finding}</p>
            <p className="mt-3 text-small text-soft">{project.dot}</p>
            <div className="mt-2">
              <ColourKey items={project.key} />
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Projects" className="mt-4 lg:col-start-1 lg:row-start-2 lg:mt-8">
        <ul ref={list}>
          {projects.map((p) => {
            const on = p.slug === active;
            return (
              <li key={p.slug} data-slug={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(p.slug)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(p.slug)}
                  className="group block py-5 lg:py-2"
                >
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`size-2.5 shrink-0 rounded-full bg-accent transition-transform duration-200 ${on ? "scale-100" : "scale-0"}`}
                    />
                    <span
                      className={`-ml-5.5 text-row font-medium transition-[translate,color] duration-200 ${on ? "translate-x-5.5 text-ink" : "text-soft"}`}
                    >
                      {p.title}
                    </span>
                    <span className="ml-auto hidden text-small whitespace-nowrap text-soft sm:block lg:hidden xl:block">{p.tools.slice(0, 2).join(", ")}</span>
                  </span>
                  <span className="mt-1.5 block max-w-[52ch] text-soft lg:sr-only">{p.finding}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
