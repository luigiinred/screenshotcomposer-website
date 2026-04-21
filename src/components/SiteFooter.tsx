import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/5 bg-white/40">
      <div className="container-page flex flex-col gap-6 py-10 text-sm text-ink/60 md:flex-row md:items-center md:justify-between">
        <div>
          &copy; {new Date().getFullYear()} ScreenShotComposer. Made for the App
          Store.
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/cli" className="hover:text-ink">
            CLI reference
          </Link>
          <Link href="/skills" className="hover:text-ink">
            Skills
          </Link>
          <Link href="/ai" className="hover:text-ink">
            AI tips
          </Link>
          <a
            href="https://github.com/luigiinred/screenshotcomposer-website"
            target="_blank"
            rel="noreferrer"
            className="hover:text-ink"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
