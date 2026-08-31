"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParallaxLayer } from "@/components/blocks/parallax";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";

/**
 * Коллаборации бренда.
 *
 * Важно: здесь только собственная графика и реальные партнёры Lit Energy.
 * Чужие логотипы (автомобильные марки и т. п.) на публичном сайте не
 * размещаем и партнёрство, которого нет, не заявляем.
 */
const COLLABS = [
  {
    slug: "arctic-lime",
    partner: "Kolvo Skate Crew",
    title: "Arctic Lime",
    year: "2025",
    text: "Лайм с огуречной прохладой для тех, кто проводит на площадке по четыре часа. Дизайн банки рисовал райдер команды, часть выручки уходит на ремонт городских спотов.",
    image: "/images/scene-motion.jpg",
    alt: "Фирменная графика: световые следы движения в цвете Arctic Lime",
    accent: "#A8FF3E",
  },
  {
    slug: "chrome-night",
    partner: "Night Loop Sessions",
    title: "Chrome Night",
    year: "2025",
    text: "Лимитка для ночных заездов по пустому городу: тёмный виноград, юдзу и повышенная доза кофеина. Тираж один раз в сезон, повторов не будет.",
    image: "/images/scene-night.jpg",
    alt: "Фирменная графика: ночная трасса, уходящая к горизонту, в цвете Chrome Night",
    accent: "#9B7BFF",
  },
];

export function CollabShowcase({ compact = false }: { compact?: boolean }) {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Коллаборации"
            title={
              <>
                Лимитки, которых
                <br />
                <span className="text-lit-mint">больше не будет</span>
              </>
            }
            description="Мы варим совместные серии с командами, которые живут на скорости. Каждая — один тираж, свой вкус и свой цвет банки."
          />
          {compact && (
            <Reveal delay={0.1}>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full border-lit-mint/35 bg-transparent font-semibold text-lit-mint hover:border-lit-mint hover:bg-lit-mint/10 hover:text-lit-mint"
              >
                <Link href="/collabs">
                  Все коллаборации
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </Reveal>
          )}
        </div>

        {/* Крупный визуал: собственная эмблема-молния в хромовом кольце */}
        <Reveal delay={0.1} className="mt-14">
          <div className="lit-dark-band relative aspect-16/9 overflow-hidden rounded-3xl border border-lit-line md:aspect-21/9">
            <ParallaxLayer
              distance={52}
              decorative={false}
              className="absolute inset-x-0 -inset-y-[18%]"
            >
              <div className="relative size-full">
                <Image
                  src="/images/collab-chrome.jpg"
                  alt="Хромовое кольцо с фирменной молнией Lit Energy на тёмном фоне"
                  fill
                  quality={75}
                  sizes="(max-width: 1280px) 95vw, 1280px"
                  className="object-cover"
                />
              </div>
            </ParallaxLayer>
            <div className="absolute inset-0 bg-linear-to-r from-lit-ink via-lit-ink/50 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-lg flex-col justify-center p-6 md:p-12">
              <p className="text-xs font-semibold tracking-[0.28em] text-lit-mint uppercase">
                Chrome Series
              </p>
              <h3 className="lit-slant mt-3 font-heading text-3xl leading-none text-lit-white uppercase sm:text-5xl">
                Хром и неон
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-lit-steel sm:text-base">
                Отдельная линия банок в хромовой отделке. Собственная графика,
                собственная эмблема — никаких чужих логотипов на нашем металле.
              </p>
            </div>
          </div>
        </Reveal>

        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {COLLABS.map((collab, i) => (
            <li key={collab.slug}>
              <Reveal delay={0.1 + i * 0.08} className="h-full">
                <article
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-lit-line bg-lit-graphite/60 backdrop-blur transition-all duration-300 hover:-translate-y-1"
                  style={
                    { "--flavor-accent": collab.accent } as React.CSSProperties
                  }
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-colors duration-300 group-hover:border-[var(--flavor-accent)]/45"
                  />
                  <div className="relative aspect-16/10 overflow-hidden">
                    <Image
                      src={collab.image}
                      alt={collab.alt}
                      fill
                      quality={75}
                      sizes="(max-width: 768px) 95vw, 620px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-lit-graphite via-lit-graphite/30 to-transparent" />
                    <span
                      className="absolute top-4 left-4 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-lit-ink uppercase"
                      style={{ backgroundColor: collab.accent }}
                    >
                      {collab.year}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-semibold tracking-[0.22em] text-lit-steel uppercase">
                      {collab.partner}
                    </p>
                    <h3 className="mt-2 text-2xl leading-none text-lit-white">
                      {collab.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-lit-steel">
                      {collab.text}
                    </p>
                    <Link
                      href={`/flavors/${collab.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                      style={{ color: collab.accent }}
                    >
                      Смотреть вкус
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal delay={0.2} className="mt-8">
          <p className="rounded-2xl border border-lit-line bg-lit-ink/50 p-5 text-xs leading-relaxed text-lit-steel">
            Хотите совместную серию? Пишите на{" "}
            <a
              href="mailto:collabs@litenergy.ru"
              className="font-semibold text-lit-mint underline-offset-4 hover:underline"
            >
              collabs@litenergy.ru
            </a>{" "}
            — мы читаем всё и отвечаем в течение трёх рабочих дней. Минимальный
            тираж совместной партии — 20 000 банок.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
