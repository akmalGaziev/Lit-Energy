"use client";

import Image from "next/image";
import {
  Battery,
  Droplets,
  Leaf,
  ScanLine,
  Snowflake,
  Zap,
} from "lucide-react";
import { ParallaxLayer } from "@/components/blocks/parallax";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";
import { Counter } from "@/components/blocks/counter";
import { cn } from "@/lib/utils";

/**
 * Плитки состава.
 *
 * Размеры намеренно разные: две крупные держат главные цифры, мелкие добавляют
 * контекст. Ровный список из шести одинаковых карточек читался как таблица и
 * не давал глазу точки входа.
 */
const TILES = [
  {
    Icon: Zap,
    title: "Кофеин",
    value: 30,
    unit: "мг / 100 мл",
    text: "135 мг на банку — примерно как двойной эспрессо. Достаточно, чтобы включиться, мало, чтобы потом трясло.",
    span: "md:col-span-6 lg:col-span-2 lg:row-span-2",
  },
  {
    Icon: Battery,
    title: "Таурин",
    value: 240,
    unit: "мг / 100 мл",
    text: "1080 мг на банку — рабочая доза, а не декоративная.",
    span: "md:col-span-3 lg:col-span-2",
  },
  {
    Icon: Snowflake,
    title: "Ноль сахара",
    text: "В Zero-линейке сахара нет вообще. Сладость даёт сукралоза — без калорий и без липкого послевкусия.",
    span: "md:col-span-3 lg:col-span-2",
  },
  {
    Icon: Leaf,
    title: "Витамины группы B",
    text: "B3, B5, B6 и B12 переводят еду в энергию. Без них кофеин просто разгоняет пульс.",
    span: "md:col-span-3 lg:col-span-2",
  },
  {
    Icon: Droplets,
    title: "Вода тройной очистки",
    text: "Обратный осмос и обратная минерализация. Основа вкуса — это вода, и мы не экономим на ней.",
    span: "md:col-span-3 lg:col-span-2",
  },
];

/** Секция «Что внутри»: состав и честные цифры в бенто-сетке. */
export function WhatsInside() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div
        aria-hidden="true"
        className="lit-grid-bg pointer-events-none absolute inset-0 opacity-60"
      />
      <ParallaxLayer
        distance={120}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <div className="size-[600px] rounded-full bg-lit-mint/6 blur-[140px]" />
      </ParallaxLayer>

      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Что внутри"
          title={
            <>
              Состав, который
              <br />
              <span className="text-lit-mint">не стыдно читать</span>
            </>
          }
          description="Мы не прячем формулу за маркетинговыми словами. Вот что делает каждую банку Lit Energy — и почему это работает."
        />

        <div className="mt-16 grid gap-4 md:grid-cols-6">
          {TILES.map(({ Icon, title, value, unit, text, span }, i) => (
            <Reveal key={title} delay={i * 0.05} className={cn("min-w-0", span)}>
              <Tile
                Icon={Icon}
                title={title}
                value={value}
                unit={unit}
                text={text}
              />
            </Reveal>
          ))}

          {/* Фото льда — часть той же сетки, а не отдельная колонка сбоку */}
          <Reveal
            delay={0.3}
            className="min-w-0 md:col-span-6 lg:col-span-4 lg:row-span-2"
          >
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-lit-line">
              <ParallaxLayer
                distance={40}
                invert
                decorative={false}
                className="absolute inset-x-0 -inset-y-[14%]"
              >
                <div className="relative size-full">
                  <Image
                    src="/images/scene-ice.jpg"
                    alt="Фирменная графика: полупрозрачные ледяные грани в мятной подсветке"
                    fill
                    quality={75}
                    sizes="(max-width: 1024px) 92vw, 720px"
                    className="object-cover"
                  />
                </div>
              </ParallaxLayer>
              <div className="absolute inset-0 bg-linear-to-t from-lit-ink via-lit-ink/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <p className="font-heading text-3xl leading-none text-lit-white uppercase md:text-5xl">
                  Подавать
                  <span className="text-lit-mint"> ледяным</span>
                </p>
                <p className="mt-3 max-w-md text-sm text-lit-steel">
                  При +4 °C мята раскрывается полностью, а горечь кофеина уходит
                  на второй план. Тёплый энергетик — испорченный энергетик.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.35} className="min-w-0 md:col-span-6 lg:col-span-2">
            <Tile
              Icon={ScanLine}
              title="Состав целиком на банке"
              text="Никаких «натуральных комплексов» без расшифровки. Каждый компонент назван и посчитан."
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Tile({
  Icon,
  title,
  value,
  unit,
  text,
}: {
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  value?: number;
  unit?: string;
  text: string;
}) {
  return (
    <article
      onPointerMove={(e) => {
        // Координаты курсора внутри плитки — по ним CSS рисует пятно света.
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="lit-spotlight group relative flex h-full flex-col rounded-2xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-lit-mint/40"
    >
      <span className="relative z-2 flex size-10 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
        <Icon className="size-5" />
      </span>

      {value !== undefined && (
        <p className="relative z-2 mt-5 font-heading text-5xl leading-none text-lit-white md:text-6xl">
          <Counter to={value} />
          <span className="ml-2 align-middle text-xs font-normal tracking-wide text-lit-steel">
            {unit}
          </span>
        </p>
      )}

      <h3
        className={cn(
          "relative z-2 leading-snug text-lit-white normal-case",
          value !== undefined ? "mt-2 text-lg" : "mt-4 text-base",
        )}
      >
        {title}
      </h3>
      <p className="relative z-2 mt-2 text-sm leading-relaxed text-lit-steel">
        {text}
      </p>
    </article>
  );
}
