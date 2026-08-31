"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Flavor, PackSize } from "@/types";
import { Button } from "@/components/ui/button";
import {
  PACK_DISCOUNT,
  contrastInk,
  formatPrice,
  packPrice,
  readableAccent,
} from "@/lib/flavors";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/utils";

const PACKS: PackSize[] = [1, 6, 12];

const PACK_LABEL: Record<PackSize, string> = {
  1: "1 банка",
  6: "6 банок",
  12: "12 банок",
};

/**
 * Выбор упаковки и добавление в корзину.
 * Цена пересчитывается сразу, скидка за упаковку показана бейджем.
 */
export function AddToCart({ flavor }: { flavor: Flavor }) {
  const { add } = useCart();
  const [pack, setPack] = useState<PackSize>(6);
  const [justAdded, setJustAdded] = useState(false);

  const accent = readableAccent(flavor.accentColor);
  const total = packPrice(flavor.price, pack);
  const full = flavor.price * pack;
  const saved = full - total;

  const handleAdd = () => {
    add(flavor, pack);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
    toast.success(`${flavor.name} × ${PACK_LABEL[pack]}`, {
      description: `Добавлено в корзину на ${formatPrice(total)}.`,
    });
  };

  return (
    <div>
      <fieldset>
        <legend className="mb-3 text-xs font-semibold tracking-[0.22em] text-lit-steel uppercase">
          Упаковка
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {PACKS.map((size) => {
            const active = pack === size;
            const discount = Math.round((PACK_DISCOUNT[size] ?? 0) * 100);
            return (
              <button
                key={size}
                type="button"
                onClick={() => setPack(size)}
                aria-pressed={active}
                className={cn(
                  "relative rounded-2xl border px-3 py-4 text-center transition-all",
                  active
                    ? "border-[var(--flavor-accent)] bg-[var(--flavor-accent)]/10"
                    : "border-lit-line-strong bg-lit-graphite/50 hover:border-lit-mint/45",
                )}
              >
                <span
                  className={cn(
                    "block text-lg leading-none font-semibold",
                    active ? "text-[var(--flavor-accent)]" : "text-lit-white",
                  )}
                >
                  {size}
                </span>
                <span className="mt-1 block text-[11px] text-lit-steel">
                  {size === 1 ? "банка" : "банок"}
                </span>
                {discount > 0 && (
                  <span
                    className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap"
                    style={{
                      backgroundColor: accent,
                      color: contrastInk(accent),
                    }}
                  >
                    −{discount}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-heading text-4xl leading-none text-lit-white">
            {formatPrice(total)}
          </p>
          {saved > 0 && (
            <p className="mt-1.5 text-sm text-lit-steel">
              <s className="opacity-60">{formatPrice(full)}</s>{" "}
              <span
                className="font-semibold"
                style={{ color: accent }}
              >
                экономия {formatPrice(saved)}
              </span>
            </p>
          )}
        </div>
        <p className="pb-1 text-right text-xs text-lit-steel">
          {formatPrice(Math.round(total / pack))}
          <br />
          за банку
        </p>
      </div>

      <Button
        type="button"
        size="lg"
        onClick={handleAdd}
        className="mt-5 w-full rounded-full py-7 text-base font-semibold transition-all hover:brightness-110"
        style={{
          backgroundColor: accent,
          color: contrastInk(accent),
          boxShadow: `0 0 30px ${accent}59`,
        }}
      >
        {justAdded ? (
          <>
            <Check className="mr-1 size-5" />
            Добавлено
          </>
        ) : (
          <>
            <ShoppingCart className="mr-1 size-5" />В корзину
          </>
        )}
      </Button>
    </div>
  );
}
