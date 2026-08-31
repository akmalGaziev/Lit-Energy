"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Package, Plus, Truck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHero } from "@/components/blocks/page-hero";
import { FlavorCard } from "@/components/blocks/flavor-card";
import { AddFlavorDialog } from "@/components/blocks/add-flavor-dialog";
import { Reveal } from "@/components/blocks/reveal";
import { useFlavors } from "@/context/flavors-context";
import { FREE_SHIPPING_FROM } from "@/context/cart-context";
import {
  CATALOG_FILTERS,
  filterFlavors,
  formatPrice,
  type CatalogFilter,
} from "@/lib/flavors";
import { cn } from "@/lib/utils";

type SortKey = "price-asc" | "price-desc" | "newest" | "name";

const SORT_LABEL: Record<SortKey, string> = {
  "price-asc": "Сначала дешёвые",
  "price-desc": "Сначала дорогие",
  newest: "Сначала новинки",
  name: "По названию",
};

const PERKS = [
  {
    Icon: Package,
    title: "Скидка за упаковку",
    text: "6 банок — минус 10%, 12 банок — минус 18%. Можно смешивать вкусы.",
  },
  {
    Icon: Truck,
    title: "Доставка от 1 дня",
    text: `По Москве — на следующий день, по России — 2–5 дней. Бесплатно от ${formatPrice(FREE_SHIPPING_FROM)}.`,
  },
  {
    Icon: ShieldCheck,
    title: "Возврат без вопросов",
    text: "Не понравился вкус — заберём упаковку и вернём деньги в течение 14 дней.",
  },
];

export function ShopView() {
  const { flavors } = useFlavors();
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const [sort, setSort] = useState<SortKey>("price-asc");

  const visible = useMemo(() => {
    const list = filterFlavors(flavors, filter);
    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name, "ru"));
        break;
    }
    return sorted;
  }, [flavors, filter, sort]);

  return (
    <>
      <PageHero
        eyebrow="Магазин"
        crumbs={[{ href: "/shop", label: "Магазин" }]}
        title={
          <>
            Собери свою
            <br />
            <span className="text-lit-mint">упаковку</span>
          </>
        }
        description="Все SKU в одном месте. Бери по одной банке на пробу или сразу дюжину со скидкой — состав и цена честно указаны у каждой позиции."
      />

      {/* Преимущества */}
      <section className="border-b border-lit-line py-12">
        <div className="mx-auto max-w-7xl px-6">
          <ul className="grid gap-4 md:grid-cols-3">
            {PERKS.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal
                  delay={i * 0.07}
                  className="flex h-full items-start gap-4 rounded-2xl border border-lit-line bg-lit-graphite/50 p-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-lit-white">
                      {title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-lit-steel">
                      {text}
                    </span>
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Витрина */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Фильтр витрины"
              className="flex flex-wrap items-center gap-2"
            >
              {CATALOG_FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition-all",
                      active
                        ? "border-lit-mint bg-lit-mint text-lit-ink shadow-[0_0_24px_rgba(15,233,192,.3)]"
                        : "border-lit-line-strong bg-lit-graphite/50 text-lit-steel hover:border-lit-mint/40 hover:text-lit-white",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="shop-sort"
                className="flex shrink-0 items-center gap-1.5 text-sm text-lit-steel"
              >
                <ArrowDownUp className="size-4" aria-hidden="true" />
                Сортировка
              </label>
              <Select
                value={sort}
                onValueChange={(v) => setSort(v as SortKey)}
              >
                <SelectTrigger
                  id="shop-sort"
                  className="w-56 border-lit-line-strong bg-lit-graphite/60"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {SORT_LABEL[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <AddFlavorDialog>
                <Button
                  variant="outline"
                  size="lg"
                  className="shrink-0 rounded-full border-lit-mint/35 bg-transparent font-semibold text-lit-mint hover:border-lit-mint hover:bg-lit-mint/10 hover:text-lit-mint"
                >
                  <Plus className="mr-1 size-4" />
                  <span className="hidden sm:inline">Добавить вкус</span>
                  <span className="sm:hidden">Вкус</span>
                </Button>
              </AddFlavorDialog>
            </div>
          </Reveal>

          <p className="mb-6 text-sm text-lit-steel">
            Показано {visible.length} из {flavors.length} позиций
          </p>

          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-lit-line-strong bg-lit-graphite/40 px-6 py-20 text-center">
              <p className="font-heading text-2xl text-lit-white uppercase">
                Ничего не нашлось
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm text-lit-steel">
                Попробуй другой фильтр — или добавь недостающий вкус сам.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((flavor, i) => (
                <li key={flavor.id} className="flex">
                  <FlavorCard
                    flavor={flavor}
                    index={i}
                    priority={i < 4}
                    className="w-full"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
