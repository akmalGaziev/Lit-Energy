"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ScrollExpandMedia from "@/components/blocks/scroll-expansion-hero";
import { HeroIntro } from "@/components/blocks/hero-intro";
import { FlavorCard } from "@/components/blocks/flavor-card";
import { WhatsInside } from "@/components/blocks/whats-inside";
import { CollabShowcase } from "@/components/blocks/collab-showcase";
import { Reviews } from "@/components/blocks/reviews";
import { CtaBand } from "@/components/blocks/cta-band";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";
import { Marquee } from "@/components/blocks/marquee";
import { Button } from "@/components/ui/button";
import { useFlavors } from "@/context/flavors-context";

export default function HomePage() {
  const { flavors } = useFlavors();
  const preview = flavors.slice(0, 4);

  return (
    <>
      {/* Hero со скролл-раскрытием — только на главной */}
      <ScrollExpandMedia
        mediaType="image"
        mediaSrc="/images/can-original.png"
        mediaAlt="Банка Lit Energy Original, мятная, 450 мл, без сахара"
        bgImageSrc="/images/hero-bg.jpg"
        title="LIT ENERGY"
        date="ZERO SUGAR · ORIGINAL"
        scrollToExpand="Скролль, чтобы раскрыть"
        mediaFit="contain"
      >
        <HeroIntro />
      </ScrollExpandMedia>

      {/* --- Вкусы (превью) --- */}
      <section className="relative py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Линейка"
              title={
                <>
                  Четыре вкуса,
                  <br />
                  <span className="text-lit-mint">один характер</span>
                </>
              }
              description="Мята, ягода, цитрус и лимитка для ночных заездов. У каждого — свой цвет банки и свой повод её открыть."
            />
            <Reveal delay={0.1}>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full border-lit-mint/35 bg-transparent font-semibold text-lit-mint hover:border-lit-mint hover:bg-lit-mint/10 hover:text-lit-mint"
              >
                <Link href="/flavors">
                  Весь каталог
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
            </Reveal>
          </div>

          <ul className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {preview.map((flavor, i) => (
              <li key={flavor.id} className="flex">
                <FlavorCard flavor={flavor} index={i} className="w-full" />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Marquee
        items={[
          "Zero Sugar",
          "450 мл",
          "Таурин 240 мг",
          "Кофеин 30 мг",
          "Без компромиссов",
          "Подавать ледяным",
        ]}
      />

      <WhatsInside />

      <CollabShowcase compact />

      <Reviews />

      <CtaBand />
    </>
  );
}
