"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { navigation } from "@/lib/routes";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="page-container flex flex-wrap items-baseline justify-between gap-4 py-6">
      <Link href="/" className="font-serif text-2xl text-ink">
        {site.name}
      </Link>
      <nav aria-label="Primary">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {navigation.map(({ href, label }) => {
            const current =
              href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className="text-secondary underline-offset-4 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline"
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
