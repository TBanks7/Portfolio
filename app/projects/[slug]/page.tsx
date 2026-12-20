import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MainChart, SecondChart } from "@/components/project-charts";
import { bySlug, projects, type Slug } from "@/lib/projects";

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = bySlug[(await params).slug as Slug];
  return project ? { title: project.title, description: project.finding } : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = bySlug[(await params).slug as Slug];
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const [question, method, ...rest] = project.sections;

  return (
    <article className="wrap pt-6 lg:pt-12">
      <header>
        <h1 className="max-w-4xl text-title font-medium">{project.title}</h1>
        <p className="mt-5 max-w-[48ch] text-lead">{project.finding}</p>
        {project.credit && (
          <p className="mt-4 max-w-[62ch]">
            Original project by{" "}
            <a href={project.credit.href} className="link">
              {project.credit.name}
            </a>
            . This page is built from a fork of that repository.
          </p>
        )}
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4 text-small">
          <div>
            <dt className="text-soft">Tools</dt>
            <dd>{project.tools.join(", ")}</dd>
          </div>
          {project.when && (
            <div>
              <dt className="text-soft">When</dt>
              <dd>{project.when}</dd>
            </div>
          )}
          <div className="max-w-md">
            <dt className="text-soft">Data</dt>
            <dd>{project.data}</dd>
          </div>
          <div>
            <dt className="text-soft">Links</dt>
            <dd className="flex flex-wrap gap-x-4">
              {project.links.map((l) => (
                <a key={l.href} href={l.href} className="link">
                  {l.label}
                </a>
              ))}
            </dd>
          </div>
        </dl>
      </header>

      <div className="mt-14 lg:mt-20">
        <MainChart slug={project.slug} />
      </div>

      <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-2 lg:gap-x-20">
        <Text {...question} />
        <Text {...method} />
      </div>

      <div className="mt-16 max-w-4xl empty:hidden lg:mt-24">
        <SecondChart slug={project.slug} />
      </div>

      <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-2 lg:gap-x-20">
        {rest.map((section) => (
          <Text key={section.heading} {...section} />
        ))}
      </div>

      <nav
        aria-label="More projects"
        className="mt-20 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-line pt-8 lg:mt-28"
      >
        <p>
          <span className="block text-small text-soft">Next project</span>
          <Link
            href={`/projects/${next.slug}`}
            className="mt-1 inline-block text-head font-medium underline-offset-4 hover:underline"
          >
            {next.title}
          </Link>
        </p>
        <Link href="/" className="link py-1">
          All projects
        </Link>
      </nav>
    </article>
  );
}

function Text({ heading, body }: { heading: string; body: string[] }) {
  return (
    <section>
      <h2 className="text-head font-medium">{heading}</h2>
      <div className="mt-4 max-w-[62ch] space-y-4">
        {body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}
