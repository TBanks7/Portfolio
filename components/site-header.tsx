import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="wrap flex h-18 items-center gap-4 sm:gap-6">
      <Link href="/" className="mr-auto py-2 font-semibold whitespace-nowrap">
        {site.name}
      </Link>
      <nav aria-label="Main" className="flex gap-4 text-small sm:gap-5">
        <Link href="/#about" className="py-2 text-soft transition-colors hover:text-ink">
          About
        </Link>
        <Link href="/#contact" className="py-2 text-soft transition-colors hover:text-ink">
          Contact
        </Link>
      </nav>
      <ThemeToggle />
    </header>
  );
}
