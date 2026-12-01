"use client";

import SiteHeader from "@/components/layouts/SiteHeader";
import { ChevronRight } from "lucide-react";
import SectionTransition from "@/components/ui/SectionTransition";
import { pageSurface, pageSurfaceToken } from "@/lib/surfaces";
import SectionShell from "@/components/layouts/SectionShell";

export default function StatusPage({
  eyebrow,
  title,
  highlight,
  subtitle,
  crumb,
  children,
}) {
  return (
    <main>
      <SiteHeader />
      <section className={`${pageSurface(0)} relative overflow-hidden text-ink-900`}>
        <div className="hero-grid-bg pointer-events-none absolute inset-0 opacity-30" />

        <SectionShell className="relative pb-16 pt-32 text-center sm:pb-20 sm:pt-36 lg:pb-24 lg:pt-40">
          <div className="mx-auto max-w-3xl">
            {eyebrow && <span className="eyebrow eyebrow-light mb-4">{eyebrow}</span>}

            <h1 className="page-title">
              {title} {highlight && <span className="hero-gradient-text">{highlight}</span>}
            </h1>

            {subtitle && (
              <p className="lead mx-auto mt-5 max-w-2xl">
                {subtitle}
              </p>
            )}

            <p className="mt-6 flex items-center justify-center gap-1.5 text-sm font-semibold text-ink-500">
              Home <ChevronRight size={15} className="text-ink-400" aria-hidden />{" "}
              <span className="text-accent-ink">{crumb || title}</span>
            </p>
          </div>
        </SectionShell>

        <SectionTransition fill={pageSurfaceToken(1)} />
      </section>

      {children && (
        <section className={`section ${pageSurface(1)}`}>
          <SectionShell className="flex flex-wrap items-center justify-center gap-3">
            {children}
          </SectionShell>
        </section>
      )}
    </main>
  );
}
