"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ParallaxLayer } from "@/components/blocks/parallax";
import { Reveal } from "@/components/blocks/reveal";

export interface Crumb {
  href: string;
  label: string;
}

/**
 * Компактный заголовочный блок внутренних страниц.
 * Скролл здесь обычный — раскрывающийся hero живёт только на главной.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-lit-line pt-32 pb-16 md:pt-40 md:pb-20">
      <div
        aria-hidden="true"
        className="lit-grid-bg pointer-events-none absolute inset-0 opacity-50"
      />
      <ParallaxLayer
        distance={60}
        className="absolute -top-40 left-1/2 -translate-x-1/2"
      >
        <div className="h-[420px] w-[820px] rounded-full bg-[var(--flavor-accent)]/8 blur-[130px]" />
      </ParallaxLayer>

      <div className="relative mx-auto max-w-7xl px-6">
        {crumbs.length > 0 && (
          <nav aria-label="Хлебные крошки" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-xs text-lit-steel">
              <li>
                <Link href="/" className="transition-colors hover:text-lit-mint">
                  Главная
                </Link>
              </li>
              {crumbs.map((crumb, i) => (
                <li key={crumb.href} className="flex items-center gap-1">
                  <ChevronRight
                    className="size-3.5 opacity-50"
                    aria-hidden="true"
                  />
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-lit-white">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="transition-colors hover:text-lit-mint"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <Reveal>
          {eyebrow && (
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.28em] text-lit-mint uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-lit-mint/60" />
              {eyebrow}
            </p>
          )}
          <h1 className="lit-slant max-w-4xl text-5xl leading-[0.92] text-lit-white sm:text-6xl md:text-7xl">
            {title}
          </h1>
          {description && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-lit-steel sm:text-lg">
              {description}
            </p>
          )}
        </Reveal>

        {children}
      </div>
    </section>
  );
}
