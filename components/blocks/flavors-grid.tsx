"use client";

import { useMemo, useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlavorCard } from "@/components/blocks/flavor-card";
import { AddFlavorDialog } from "@/components/blocks/add-flavor-dialog";
import { Reveal } from "@/components/blocks/reveal";
import { useFlavors } from "@/context/flavors-context";
import {
  CATALOG_FILTERS,
  filterFlavors,
  type CatalogFilter,
} from "@/lib/flavors";
import { cn } from "@/lib/utils";

/**
 * Каталог вкусов: фильтры + сетка карточек + кнопка добавления.
 * Используется на /flavors; на главной живёт укороченная превью-версия.
 */
export function FlavorsGrid() {
  const { flavors } = useFlavors();
  const [filter, setFilter] = useState<CatalogFilter>("all");

  const visible = useMemo(
    () => filterFlavors(flavors, filter),
    [flavors, filter],
  );

  return (
    <div>
      <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Фильтр каталога"
          className="flex flex-wrap items-center gap-2"
        >
          <SlidersHorizontal
            className="mr-1 size-4 shrink-0 text-lit-steel"
            aria-hidden="true"
          />
          {CATALOG_FILTERS.map((option) => {
            const active = filter === option.value;
            const count = filterFlavors(flavors, option.value).length;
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
                <span
                  className={cn(
                    "ml-1.5 text-xs",
                    active ? "text-lit-ink/60" : "text-lit-steel/70",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <AddFlavorDialog>
          <Button
            variant="outline"
            size="lg"
            className="shrink-0 rounded-full border-lit-mint/35 bg-transparent font-semibold text-lit-mint hover:border-lit-mint hover:bg-lit-mint/10 hover:text-lit-mint"
          >
            <Plus className="mr-1 size-4" />
            Добавить вкус
          </Button>
        </AddFlavorDialog>
      </Reveal>

      {visible.length === 0 ? (
        <Reveal className="rounded-2xl border border-dashed border-lit-line-strong bg-lit-graphite/40 px-6 py-20 text-center">
          <p className="font-heading text-2xl text-lit-white uppercase">
            В этой категории пока пусто
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-lit-steel">
            Сними фильтр или добавь сюда собственный вкус — страница соберётся
            автоматически.
          </p>
        </Reveal>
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
  );
}
