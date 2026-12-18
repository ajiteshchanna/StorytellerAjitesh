import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { site } from "@/content/site";
import { caveat, instrumentSerif, manrope } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${site.name} | ${site.brand}`, template: `%s | ${site.name}` },
  description: `${site.tagline} ${site.identity}`,
};

export const viewport: Viewport = {
  themeColor: "#f6f2e9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${caveat.variable} ${manrope.variable}`}>
      <body className="paper-surface flex min-h-dvh flex-col antialiased">
        {/* A visitor who has already seen the introduction gets the finished writing: keep the stage
            hidden until it is drawn, so that the pen is not seen to jump. This has to run before the
            first paint, so it is a plain inline script (Next's own loader would come later). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("ac-intro-seen")==="1"){var s=document.createElement("style");s.textContent="[data-stage]:not([data-ready]){visibility:hidden}";document.head.appendChild(s)}}catch(e){}`,
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
