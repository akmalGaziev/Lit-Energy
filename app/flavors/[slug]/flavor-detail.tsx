"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Droplet, Flame, Snowflake, Zap } from "lucide-react";
import { CanImage } from "@/components/blocks/can-image";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";
import { FlavorCard } from "@/components/blocks/flavor-card";
import { AddToCart } from "@/components/blocks/add-to-cart";
import { Counter } from "@/components/blocks/counter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFlavors } from "@/context/flavors-context";
import {
  CATEGORY_LABEL,
  SUGAR_LABEL,
  contrastInk,
  defaultIngredients,
  readableAccent,
  shadeHex,
} from "@/lib/flavors";
import type { FlavorNote } from "@/types";

/** Профиль по умолчанию — для вкусов, добавленных через интерфейс. */
function fallbackNotes(name: string): FlavorNote[] {
  return [
    { label: name, intensity: 90 },
    { label: "Свежесть", intensity: 65 },
    { label: "Кислотность", intensity: 45 },
    { label: "Сладость", intensity: 25 },
  ];
}

export function FlavorDetail({ slug }: { slug: string }) {
  const { flavors, ready, getBySlug } = useFlavors();
  const flavor = getBySlug(slug);

  /*
   * Заголовок вкладки для вкусов из localStorage. generateMetadata работает
   * на сервере и знает только стартовый каталог, поэтому для добавленных
   * через интерфейс вкусов title проставляем на клиенте.
   */
  useEffect(() => {
    if (!flavor) return;
    document.title = `${flavor.name} — ${flavor.volumeMl} мл · Lit Energy`;
  }, [flavor]);

  if (!flavor) {
    return (
      <div className="mx-auto flex min-h-[70svh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <h1 className="lit-slant font-heading text-5xl text-lit-white uppercase">
          {ready ? "Такого вкуса нет" : "Загружаем вкус…"}
        </h1>
        <p className="mt-5 text-lit-steel">
          {ready
            ? `Вкуса с адресом «${slug}» нет в каталоге. Возможно, его удалили или ссылка набрана с опечаткой.`
            : "Читаем каталог из локального хранилища."}
        </p>
        {ready && (
          <Button
            asChild
            size="lg"
            className="mt-8 rounded-full bg-lit-mint px-8 font-semibold text-lit-ink hover:bg-lit-mint-deep"
          >
            <Link href="/flavors">
              <ArrowLeft className="mr-1 size-4" />
              Вернуться в каталог
            </Link>
          </Button>
        )}
      </div>
    );
  }

  const accent = readableAccent(flavor.accentColor);
  const ink = contrastInk(accent);
  const notes =
    flavor.notes && flavor.notes.length > 0
      ? flavor.notes
      : fallbackNotes(flavor.name);
  const ingredients =
    flavor.ingredients && flavor.ingredients.length > 0
      ? flavor.ingredients
      : defaultIngredients(flavor);

  const others = flavors.filter((f) => f.id !== flavor.id).slice(0, 4);

  const caffeinePerCan = Math.round(
    (flavor.caffeineMgPer100 * flavor.volumeMl) / 100,
  );
  const taurinePerCan = Math.round(
    (flavor.taurineMgPer100 * flavor.volumeMl) / 100,
  );

  return (
    /*
     * Акцент вкуса подменяет фирменную мяту на уровне всей страницы:
     * все утилиты, завязанные на --flavor-accent, перекрашиваются разом.
     */
    <div
      style={
        {
          "--flavor-accent": accent,
          "--flavor-accent-deep": shadeHex(accent, -0.25),
        } as React.CSSProperties
      }
    >
      <PageHero
        eyebrow={`${CATEGORY_LABEL[flavor.category]} · ${SUGAR_LABEL[flavor.sugar]}`}
        crumbs={[
          { href: "/flavors", label: "Вкусы" },
          { href: `/flavors/${flavor.slug}`, label: flavor.name },
        ]}
        title={
          <>
            Lit Energy
            <br />
            <span style={{ color: accent }}>{flavor.name}</span>
          </>
        }
        description={flavor.shortDescription}
      />

      {/* --- Товар --- */}
      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2 lg:gap-16">
          {/* Фото банки: закреплено, пока читаешь описание и состав */}
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl border border-lit-line bg-lit-graphite/40">
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at 50% 75%, ${accent}33 0%, transparent 65%)`,
                }}
              />
              <div className="relative aspect-4/5">
                <CanImage
                  src={flavor.image}
                  alt={`Банка Lit Energy ${flavor.name}, ${flavor.volumeMl} мл, ${SUGAR_LABEL[flavor.sugar]}`}
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 1024px) 90vw, 560px"
                  className="object-contain p-10"
                />
              </div>
              <span
                className="absolute top-5 left-5 rounded-full px-3 py-1.5 text-xs font-bold tracking-wide uppercase"
                style={{ backgroundColor: accent, color: ink }}
              >
                {SUGAR_LABEL[flavor.sugar]}
              </span>
            </div>
          </Reveal>

          {/* Описание, характеристики, покупка */}
          <div className="flex flex-col">
            <Reveal delay={0.08}>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-lit-line-strong px-3 py-1 text-xs text-lit-steel"
                >
                  {CATEGORY_LABEL[flavor.category]}
                </Badge>
                <Badge
                  variant="outline"
                  className="rounded-full border-lit-line-strong px-3 py-1 text-xs text-lit-steel"
                >
                  {flavor.volumeMl} мл
                </Badge>
                <Badge
                  variant="outline"
                  className="rounded-full border-lit-line-strong px-3 py-1 text-xs text-lit-steel"
                >
                  {SUGAR_LABEL[flavor.sugar]}
                </Badge>
              </div>

              <p className="mt-6 text-base leading-relaxed text-lit-steel sm:text-lg">
                {flavor.description}
              </p>
            </Reveal>

            {/* Характеристики */}
            <Reveal delay={0.12} className="mt-8">
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Spec
                  Icon={Droplet}
                  label="Объём"
                  value={flavor.volumeMl}
                  unit="мл"
                  accent={accent}
                />
                <Spec
                  Icon={Zap}
                  label="Кофеин"
                  value={flavor.caffeineMgPer100}
                  unit="мг"
                  hint={`${caffeinePerCan} мг на банку`}
                  accent={accent}
                />
                <Spec
                  Icon={Flame}
                  label="Таурин"
                  value={flavor.taurineMgPer100}
                  unit="мг"
                  hint={`${taurinePerCan} мг на банку`}
                  accent={accent}
                />
                <Spec
                  Icon={Snowflake}
                  label="Сахар"
                  value={flavor.sugar === "zero" ? 0 : undefined}
                  unit={flavor.sugar === "zero" ? "г" : "Есть"}
                  accent={accent}
                />
              </dl>
            </Reveal>

            {/* Вкусовой профиль */}
            <Reveal delay={0.16} className="mt-8">
              <h2 className="mb-4 text-xs font-semibold tracking-[0.22em] text-lit-steel uppercase">
                Вкусовой профиль
              </h2>
              <ul className="space-y-3">
                {notes.map((note) => (
                  <li key={note.label}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4">
                      <span className="text-sm text-lit-white">
                        {note.label}
                      </span>
                      <span className="text-xs text-lit-steel tabular-nums">
                        {note.intensity}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-lit-hover"
                      role="img"
                      aria-label={`${note.label}: интенсивность ${note.intensity} из 100`}
                    >
                      <div
                        className="h-full rounded-full transition-[width] duration-700"
                        style={{
                          width: `${note.intensity}%`,
                          background: `linear-gradient(90deg, ${shadeHex(accent, -0.3)}, ${accent})`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* Покупка */}
            <Reveal delay={0.2} className="mt-10">
              <div className="rounded-3xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur">
                <AddToCart flavor={flavor} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --- Состав --- */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <SectionHeading
              eyebrow="Состав"
              title={
                <>
                  Что налито
                  <br />
                  <span style={{ color: accent }}>в банку</span>
                </>
              }
              description="Полный состав без сокращений — ровно то, что напечатано на этикетке."
            />

            <Reveal delay={0.1}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {ingredients.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-lit-line bg-lit-graphite/40 px-4 py-3 text-sm text-lit-steel"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-6 rounded-2xl border border-lit-line bg-lit-ink/50 p-5 text-xs leading-relaxed text-lit-steel">
                Пищевая ценность на 100 мл:{" "}
                {flavor.sugar === "zero" ? "0,9" : "11,4"} г углеводов,{" "}
                {flavor.sugar === "zero" ? "4" : "48"} ккал. Хранить при
                температуре от 0 до +25 °C. После вскрытия хранить в холодильнике
                не более 24 часов. Не рекомендуется детям до 18 лет, беременным и
                людям с чувствительностью к кофеину.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --- Другие вкусы --- */}
      {others.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <SectionHeading
              eyebrow="Ещё в линейке"
              title={
                <>
                  Попробуй
                  <span style={{ color: accent }}> соседей</span>
                </>
              }
            />
            <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((other, i) => (
                <li key={other.id} className="flex">
                  <FlavorCard flavor={other} index={i} className="w-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

function Spec({
  Icon,
  label,
  value,
  unit,
  hint,
  accent,
}: {
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  /** Число досчитывается при появлении; для нечисловых значений — undefined. */
  value?: number;
  unit: string;
  hint?: string;
  accent: string;
}) {
  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="lit-spotlight relative rounded-2xl border border-lit-line bg-lit-graphite/50 p-4 transition-colors hover:border-[var(--flavor-accent)]/40"
    >
      <Icon
        className="relative z-2 size-4"
        style={{ color: accent }}
        aria-hidden="true"
      />
      <dt className="relative z-2 mt-3 text-[10px] tracking-[0.18em] text-lit-steel uppercase">
        {label}
      </dt>
      <dd className="relative z-2 mt-1 font-heading text-3xl leading-none text-lit-white">
        {value !== undefined ? <Counter to={value} /> : null}
        <span
          className={
            value !== undefined
              ? "ml-1 align-middle text-xs font-normal text-lit-steel"
              : "text-2xl"
          }
        >
          {unit}
        </span>
      </dd>
      {hint && (
        <p className="relative z-2 mt-1 text-[11px] text-lit-steel">{hint}</p>
      )}
    </div>
  );
}
