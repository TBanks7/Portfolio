import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="wrap scroll-mt-8 pt-24 pb-12 lg:pt-36">
      <h2 className="text-title font-medium">Have data that needs explaining?</h2>
      <p className="mt-6 text-lead">
        <a href={`mailto:${site.email}`} className="link break-words">
          {site.email}
        </a>
      </p>
      <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-small text-soft">
        <li>
          <a href={site.linkedin} className="inline-block py-1.5 transition-colors hover:text-ink">LinkedIn</a>
        </li>
        <li>
          <a href={site.github} className="inline-block py-1.5 transition-colors hover:text-ink">GitHub</a>
        </li>
      </ul>
    </footer>
  );
}
