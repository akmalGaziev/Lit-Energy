"use client";

import Link from "next/link";
import { ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Flavor } from "@/types";
import { Badge } from "@/components/ui/badge";
import { CanImage } from "@/components/blocks/can-image";
import { Reveal } from "@/components/blocks/reveal";
import { useCart } from "@/context/cart-context";
import { useFlavors } from "@/context/flavors-context";
import {
  CATEGORY_LABEL,
  SUGAR_LABEL,
  contrastInk,
  formatPrice,
  readableAccent,
} from "@/lib/flavors";
import { cn } from "@/lib/utils";

export function FlavorCard({
  flavor,
  index = 0,
  priority = false,
  className,
}: {
  flavor: Flavor;
  index?: number;
  priority?: boolean;
  className?: string;
}) {
  const { add, removeByFlavor } = useCart();
  const { removeFlavor } = useFlavors();
  const accent = readableAccent(flavor.accentColor);
  // Стартовые вкусы из сида удалять нельзя — только добавленные через интерфейс.
  const removable = !flavor.isSeed;

  return (
    <Reveal as="article" delay={Math.min(index * 0.06, 0.3)} className={className}>
      <div
        onPointerMove={(e) => {
          // Координаты курсора внутри карточки — по ним CSS рисует пятно света.
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
        className="lit-spotlight group relative flex h-full flex-col overflow-hidden rounded-2xl border border-lit-line bg-lit-graphite/60 backdrop-blur transition-all duration-300 hover:-translate-y-1"
        style={
          {
            "--flavor-accent": accent,
          } as React.CSSProperties
        }
      >
        {/* Мятная (или фирменная для вкуса) обводка на hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-colors duration-300 group-hover:border-[var(--flavor-accent)]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ boxShadow: `0 24px 60px -32px ${accent}` }}
        />

        <Link
          href={`/flavors/${flavor.slug}`}
          className="relative flex aspect-4/5 items-center justify-center overflow-hidden"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-2/3 opacity-40 transition-opacity duration-500 group-hover:opacity-70"
            style={{
              background: `radial-gradient(ellipse at 50% 100%, ${accent}55 0%, transparent 70%)`,
            }}
          />
          <CanImage
            src={flavor.image}
            alt={`Банка Lit Energy ${flavor.name}, ${flavor.volumeMl} мл`}
            fill
            priority={priority}
            quality={90}
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 300px"
            className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
          />

          <span className="absolute top-4 left-4 flex flex-wrap gap-1.5 pr-12">
            <Badge
              className="rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold"
              style={{ backgroundColor: accent, color: contrastInk(accent) }}
            >
              {SUGAR_LABEL[flavor.sugar]}
            </Badge>
            {flavor.category !== "original" && (
              <Badge
                variant="outline"
                className="rounded-full border-lit-line-strong bg-lit-ink/70 px-2.5 py-1 text-[11px] font-semibold text-lit-white backdrop-blur"
              >
                {CATEGORY_LABEL[flavor.category]}
              </Badge>
            )}
          </span>
        </Link>

        {removable && (
          <button
            type="button"
            onClick={async () => {
              try {
                await removeFlavor(flavor.id);
                // Иначе в корзине осталась бы позиция, ведущая в никуда.
                const dropped = removeByFlavor(flavor.id);
                toast.success(`Вкус «${flavor.name}» удалён`, {
                  description:
                    dropped > 0
                      ? "Он пропал из каталога, меню и футера — и убран из корзины."
                      : "Он пропал из каталога, меню и футера.",
                });
              } catch (error) {
                toast.error("Не удалось удалить вкус", {
                  description:
                    error instanceof Error ? error.message : undefined,
                });
              }
            }}
            aria-label={`Удалить вкус ${flavor.name} из каталога`}
            className="absolute top-4 right-4 z-10 flex size-8 items-center justify-center rounded-full border border-lit-line-strong bg-lit-ink/70 text-lit-steel opacity-0 backdrop-blur transition-all group-hover:opacity-100 hover:border-red-400/50 hover:text-red-400 focus-visible:opacity-100"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}

        <div className="flex flex-1 flex-col p-5 pt-1">
          <h3 className="flex items-start gap-2 text-xl leading-tight text-lit-white">
            <span
              aria-hidden="true"
              className="mt-2 size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
            />
            <Link
              href={`/flavors/${flavor.slug}`}
              className="transition-colors group-hover:text-[var(--flavor-accent)]"
            >
              {flavor.name}
            </Link>
          </h3>

          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-lit-steel">
            {flavor.shortDescription}
          </p>

          <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-lit-line py-3 text-center">
            <div>
              <dt className="text-[10px] tracking-widest text-lit-steel uppercase">
                Объём
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-lit-white">
                {flavor.volumeMl} мл
              </dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-widest text-lit-steel uppercase">
                Кофеин
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-lit-white">
                {flavor.caffeineMgPer100} мг
              </dd>
            </div>
            <div>
              <dt className="text-[10px] tracking-widest text-lit-steel uppercase">
                Таурин
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-lit-white">
                {flavor.taurineMgPer100} мг
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-lg font-semibold text-lit-white">
              {formatPrice(flavor.price)}
              <span className="ml-1 text-xs font-normal text-lit-steel">
                / банка
              </span>
            </p>

            <div className="flex items-center gap-1.5">
              <Link
                href={`/flavors/${flavor.slug}`}
                aria-label={`Подробнее о вкусе ${flavor.name}`}
                className="flex size-9 items-center justify-center rounded-full border border-lit-line-strong text-lit-steel transition-all hover:border-[var(--flavor-accent)]/50 hover:text-[var(--flavor-accent)]"
              >
                <ArrowUpRight className="size-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  add(flavor, 1);
                  toast.success(`${flavor.name} — в корзине`, {
                    description: "Одна банка добавлена к заказу.",
                  });
                }}
                aria-label={`Добавить ${flavor.name} в корзину`}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-transform active:scale-95",
                )}
                style={{ backgroundColor: accent, color: contrastInk(accent) }}
              >
                <Plus className="size-4" />
                В корзину
              </button>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
