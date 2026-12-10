"use client";

import { Logo } from "@/components/BrandMark";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "User Finder", match: (path: string) => path === "/" },
  {
    href: "/tiktok-region-finder",
    label: "Region Finder",
    match: (path: string) => path.startsWith("/tiktok-region-finder"),
  },
  {
    href: "/tiktok-story-viewer",
    label: "Story Viewer",
    match: (path: string) => path.startsWith("/tiktok-story-viewer"),
  },
  {
    href: "/tiktok-repost-viewer",
    label: "Repost Viewer",
    match: (path: string) => path.startsWith("/tiktok-repost-viewer"),
  },
] as const;

export function SiteHeader() {
  const pathname = usePathname() || "/";

  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-4 py-3 sm:py-4">
        <Link href="/" aria-label="TokLookup home" className="hover:opacity-90">
          <Logo />
        </Link>
        <nav
          aria-label="Main"
          className="ml-auto flex flex-wrap items-center gap-x-1 gap-y-1 text-sm font-medium sm:gap-x-2"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "rounded-lg bg-teal-50 px-2.5 py-1.5 font-semibold text-teal-900 ring-1 ring-teal-800/15"
                    : "rounded-lg px-2.5 py-1.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
