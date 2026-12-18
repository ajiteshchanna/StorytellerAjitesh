"use client";

/*
 * The header stays at the top of the screen. It keeps one height, so the page never moves
 * under it; once the page is scrolled it takes a paper background and a hairline, and a thin
 * line of ink along that hairline shows how far down the page the visitor is. On phones the
 * links sit in a menu that is a plain <details>, so it also opens without JavaScript.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { navigation } from "@/lib/routes";

export function SiteHeader() {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      header.current?.style.setProperty("--read", `${max > 0 ? Math.min(1, window.scrollY / max) : 0}`);
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The menu closes when a page is chosen, and with Escape.
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const links = navigation.map(({ href, label }) => {
    const current = href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return { href, label, current };
  });

  return (
    <header
      ref={header}
      data-scrolled={scrolled}
      className="group/header sticky top-0 z-40 h-16 border-b border-transparent transition-[background-color,border-color] duration-300 motion-reduce:transition-none data-[scrolled=true]:border-ink/10 data-[scrolled=true]:bg-paper/90 data-[scrolled=true]:backdrop-blur-sm sm:h-20"
    >
      <div className="page-container flex h-full items-center justify-between gap-4">
        <Link href="/" className="font-serif text-2xl text-ink">
          {site.name}
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-x-6 text-sm">
            {links.map(({ href, label, current }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className="inline-flex min-h-11 items-center text-secondary underline-offset-[6px] hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <details ref={menu} className="group md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm text-ink [&::-webkit-details-marker]:hidden">
            Menu
            <span aria-hidden="true" className="font-hand text-xl leading-none transition-transform group-open:rotate-90">
              →
            </span>
          </summary>
          <nav aria-label="Primary" className="absolute inset-x-0 top-full border-b border-ink/10 bg-paper shadow-paper">
            <ul className="page-container grid grid-cols-2 gap-x-6 py-3 text-base">
              {links.map(({ href, label, current }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className="flex min-h-11 items-center text-secondary aria-[current=page]:text-ink aria-[current=page]:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-ink/70 opacity-0 transition-opacity group-data-[scrolled=true]/header:opacity-100"
        style={{ transform: "scaleX(var(--read, 0))" }}
      />
    </header>
  );
}
