"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddFlavorDialog } from "@/components/blocks/add-flavor-dialog";
import { Counter } from "@/components/blocks/counter";

const STATS = [
  { value: 240, unit: "мг/100 мл", label: "Таурин" },
  { value: 30, unit: "мг/100 мл", label: "Кофеин" },
  { value: 450, unit: "мл", label: "Объём банки" },
];

/**
 * Вступительный блок внутри hero: слоган, три показателя и два действия.
 * Появляется только после полного раскрытия медиа.
 */
export function HeroIntro() {
  return (
    <div className="mx-auto max-w-4xl text-center">
      <p className="lit-slant font-heading text-2xl leading-tight text-lit-white uppercase sm:text-3xl md:text-4xl">
        Ток вместо сахара.
        <br />
        <span className="text-lit-mint">Держит, пока ты не закончил.</span>
      </p>

      <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-lit-steel sm:text-lg">
        Мы варим энергетики для тех, кто не любит приторное. Ледяная мята, ноль
        сахара и честный состав на банке — без мелкого шрифта и без обещаний,
        которых не выполнить.
      </p>

      <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-lit-line bg-lit-graphite/60 px-4 py-5 backdrop-blur"
          >
            <dd className="font-heading text-4xl leading-none text-lit-mint">
              <Counter to={stat.value} />
              <span className="ml-1 text-xs font-normal tracking-wide text-lit-steel">
                {stat.unit}
              </span>
            </dd>
            <dt className="mt-2 text-xs tracking-[0.18em] text-lit-steel uppercase">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button
          asChild
          size="lg"
          className="w-full rounded-full bg-lit-mint px-8 py-6 text-base font-semibold text-lit-ink transition-shadow hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)] sm:w-auto"
        >
          <Link href="/flavors">
            Смотреть все вкусы
            <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>

        <AddFlavorDialog>
          <Button
            variant="outline"
            size="lg"
            className="w-full rounded-full border-lit-mint/35 bg-transparent px-8 py-6 text-base font-semibold text-lit-mint hover:border-lit-mint hover:bg-lit-mint/10 hover:text-lit-mint sm:w-auto"
          >
            <Plus className="mr-1 size-4" />
            Добавить вкус
          </Button>
        </AddFlavorDialog>
      </div>
    </div>
  );
}
