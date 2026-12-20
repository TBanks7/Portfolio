import { ProjectIndex } from "@/components/project-index";
import { education, site, skills, work } from "@/lib/site";

export default function Home() {
  return (
    <>
      <ProjectIndex>
        <h1 className="pt-4 text-title font-medium lg:pt-2">
          {site.name} is a {site.role} in {site.city}.
        </h1>
        <p className="mt-5 max-w-[44ch] text-soft">
          The same 579 dots draw all nine projects.
          <span className="hidden lg:inline"> Point at one and watch them rearrange.</span>
          <span className="lg:hidden"> Scroll and watch them rearrange.</span>
        </p>
      </ProjectIndex>

      <section id="about" className="wrap scroll-mt-8 pt-24 lg:pt-36">
        <h2 className="text-title font-medium">About</h2>
        <div className="mt-8 grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-14 lg:grid-cols-2">
          <div>
            <div className="max-w-[58ch] space-y-5">
              <p className="text-lead">
                I clean messy data, question it, and explain what it says to people who have better things to do than
                read a spreadsheet.
              </p>
              <p>
                I studied computer science and built web software before taking a master&rsquo;s in big data analytics. My
                most recent role was with health records, where a wrong number matters.
              </p>
              <p>If I weren&rsquo;t doing this I&rsquo;d probably be a footballer, so two of these projects are about football.</p>
            </div>

            <h3 className="mt-14 text-head font-medium">Education</h3>
            <ul className="mt-5 space-y-5">
              {education.map((e) => (
                <li key={e.what}>
                  <p className="font-semibold">{e.what}</p>
                  <p className="text-small text-soft">
                    {e.where}. {e.note}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-head font-medium">Where I&rsquo;ve worked</h3>
            <ul className="mt-5 space-y-8">
              {work.map((w) => (
                <li key={w.place}>
                  <p className="font-semibold">{w.place}</p>
                  <p className="text-small text-soft">
                    {w.where}. {w.when}
                  </p>
                  <p className="mt-2 max-w-[58ch]">{w.what}</p>
                </li>
              ))}
            </ul>

            <h3 className="mt-14 text-head font-medium">What I work with</h3>
            <dl className="mt-5 space-y-4">
              {skills.map((s) => (
                <div key={s.group} className="sm:grid sm:grid-cols-[7rem_1fr] sm:gap-4">
                  <dt className="font-semibold">{s.group}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
