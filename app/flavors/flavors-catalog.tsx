"use client";

import { PageHero } from "@/components/blocks/page-hero";
import { FlavorsGrid } from "@/components/blocks/flavors-grid";
import { CtaBand } from "@/components/blocks/cta-band";
import { useFlavors } from "@/context/flavors-context";

export function FlavorsCatalog() {
  const { flavors } = useFlavors();

  return (
    <>
      <PageHero
        eyebrow="Каталог"
        crumbs={[{ href: "/flavors", label: "Вкусы" }]}
        title={
          <>
            Все вкусы
            <br />
            <span className="text-lit-mint">Lit Energy</span>
          </>
        }
        description={`${flavors.length} вкусов в линейке: постоянные, лимитки и совместные серии. У каждого свой цвет, свой профиль и своя страница.`}
      />

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <FlavorsGrid />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
