import Link from "next/link";

const links = [
  { href: "/", label: "Overview" },
  { href: "/cli", label: "CLI" },
  { href: "/skills", label: "Skills" },
  { href: "/ai", label: "AI workflow" },
];

export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-plate/85 backdrop-blur">
      <div className="container-page flex h-14 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span
            aria-hidden
            className="block h-6 w-6 rounded-md bg-gradient-to-br from-accent to-cool"
          />
          <span>ScreenShotComposer</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-ink/70 hover:bg-white hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
          <a
            href="https://github.com/luigiinred/screenshotcomposer-website"
            target="_blank"
            rel="noreferrer"
            className="ml-2 rounded-full border border-ink/15 px-3 py-1.5 text-ink/80 hover:border-ink/40 hover:text-ink"
          >
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}
