"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CanImage } from "@/components/blocks/can-image";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal } from "@/components/blocks/reveal";
import {
  FREE_SHIPPING_FROM,
  PROMOS,
  useCart,
} from "@/context/cart-context";
import { PACK_DISCOUNT, formatPrice, readableAccent } from "@/lib/flavors";

export function CartView() {
  const {
    items,
    ready,
    totalCans,
    subtotal,
    discount,
    shipping,
    total,
    promo,
    promoError,
    setQuantity,
    remove,
    clear,
    applyPromo,
    clearPromo,
  } = useCart();

  const [code, setCode] = useState("");

  const untilFreeShipping = Math.max(0, FREE_SHIPPING_FROM - (subtotal - discount));

  if (ready && items.length === 0) {
    return (
      <>
        <PageHero
          eyebrow="Корзина"
          crumbs={[{ href: "/cart", label: "Корзина" }]}
          title={
            <>
              Здесь пока
              <br />
              <span className="text-lit-mint">пусто</span>
            </>
          }
          description="Ни одной банки. Исправим это — в каталоге пять вкусов, и все холодные."
        />
        <div className="mx-auto max-w-7xl px-6 py-20">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-lit-mint px-8 py-6 text-base font-semibold text-lit-ink hover:bg-lit-mint-deep"
          >
            <Link href="/shop">
              В магазин
              <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Корзина"
        crumbs={[{ href: "/cart", label: "Корзина" }]}
        title={
          <>
            Твой
            <span className="text-lit-mint"> заказ</span>
          </>
        }
        description={
          ready
            ? `${items.length} ${plural(items.length, "позиция", "позиции", "позиций")}, ${totalCans} ${plural(totalCans, "банка", "банки", "банок")} всего.`
            : "Читаем корзину…"
        }
      />

      <section className="py-12 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          {/* --- Позиции --- */}
          <div>
            <ul className="space-y-4">
              {items.map((item, i) => {
                const accent = readableAccent(item.accentColor);
                const off = PACK_DISCOUNT[item.packSize] ?? 0;
                const linePrice =
                  Math.round(item.unitPrice * item.packSize * (1 - off)) *
                  item.quantity;

                return (
                  <li key={item.key}>
                    <Reveal delay={Math.min(i * 0.05, 0.25)}>
                      <article className="flex gap-4 rounded-2xl border border-lit-line bg-lit-graphite/50 p-4 backdrop-blur sm:gap-5 sm:p-5">
                        <Link
                          href={`/flavors/${item.slug}`}
                          className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-lit-ink/50 sm:size-28"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-0"
                            style={{
                              background: `radial-gradient(ellipse at 50% 90%, ${accent}44 0%, transparent 70%)`,
                            }}
                          />
                          <CanImage
                            src={item.image}
                            alt={`Банка Lit Energy ${item.name}`}
                            fill
                            sizes="112px"
                            className="object-contain p-2"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h2 className="flex items-center gap-2 text-lg leading-tight text-lit-white normal-case">
                                <span
                                  aria-hidden="true"
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: accent }}
                                />
                                <Link
                                  href={`/flavors/${item.slug}`}
                                  className="truncate transition-colors hover:text-[var(--flavor-accent)]"
                                  style={
                                    {
                                      "--flavor-accent": accent,
                                    } as React.CSSProperties
                                  }
                                >
                                  {item.name}
                                </Link>
                              </h2>
                              <p className="mt-1 text-sm text-lit-steel">
                                Упаковка {item.packSize}{" "}
                                {plural(item.packSize, "банка", "банки", "банок")}
                                {off > 0 && (
                                  <span
                                    className="ml-2 font-semibold"
                                    style={{ color: accent }}
                                  >
                                    −{Math.round(off * 100)}%
                                  </span>
                                )}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                remove(item.key);
                                toast(`${item.name} убран из корзины`);
                              }}
                              aria-label={`Убрать ${item.name} из корзины`}
                              className="shrink-0 rounded-lg p-2 text-lit-steel transition-colors hover:text-red-400"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                            <div className="flex items-center gap-1 rounded-full border border-lit-line-strong bg-lit-ink/50 p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setQuantity(item.key, item.quantity - 1)
                                }
                                aria-label={`Уменьшить количество ${item.name}`}
                                className="flex size-8 items-center justify-center rounded-full text-lit-steel transition-colors hover:bg-lit-hover hover:text-lit-white"
                              >
                                <Minus className="size-3.5" />
                              </button>
                              <span
                                aria-live="polite"
                                className="min-w-8 text-center text-sm font-semibold text-lit-white tabular-nums"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setQuantity(item.key, item.quantity + 1)
                                }
                                aria-label={`Увеличить количество ${item.name}`}
                                className="flex size-8 items-center justify-center rounded-full text-lit-steel transition-colors hover:bg-lit-hover hover:text-lit-white"
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </div>

                            <p className="text-lg font-semibold text-lit-white">
                              {formatPrice(linePrice)}
                            </p>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ul>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clear();
                  toast("Корзина очищена");
                }}
                className="mt-6 text-sm text-lit-steel underline-offset-4 transition-colors hover:text-red-400 hover:underline"
              >
                Очистить корзину
              </button>
            )}
          </div>

          {/* --- Итог --- */}
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <div className="rounded-3xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur">
              <h2 className="text-xl text-lit-white">Итог</h2>

              {/* Промокод */}
              <div className="mt-6">
                {promo ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-lit-mint/30 bg-lit-mint/10 px-4 py-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm">
                      <Tag className="size-4 shrink-0 text-lit-mint" />
                      <span className="truncate">
                        <span className="font-semibold text-lit-mint">
                          {promo.code}
                        </span>
                        <span className="ml-2 text-lit-steel">
                          {promo.label}
                        </span>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromo();
                        setCode("");
                      }}
                      aria-label="Убрать промокод"
                      className="shrink-0 rounded-lg p-1 text-lit-steel transition-colors hover:text-lit-white"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (applyPromo(code)) toast.success("Промокод применён");
                    }}
                  >
                    <label
                      htmlFor="promo"
                      className="mb-2 block text-xs font-semibold tracking-[0.2em] text-lit-steel uppercase"
                    >
                      Промокод
                    </label>
                    <div className="flex gap-2">
                      <Input
                        id="promo"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="LIT10"
                        aria-invalid={Boolean(promoError)}
                        aria-describedby={promoError ? "promo-error" : undefined}
                        className="border-lit-line-strong bg-lit-ink/60 uppercase"
                      />
                      <Button
                        type="submit"
                        size="lg"
                        variant="outline"
                        className="shrink-0 rounded-lg border-lit-line-strong text-lit-white hover:border-lit-mint/50 hover:text-lit-mint"
                      >
                        Применить
                      </Button>
                    </div>
                    {promoError && (
                      <p
                        id="promo-error"
                        role="alert"
                        className="mt-2 text-xs text-red-400"
                      >
                        {promoError}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-lit-steel">
                      Действующие коды: {PROMOS.map((p) => p.code).join(", ")}
                    </p>
                  </form>
                )}
              </div>

              {/* Суммы */}
              <dl className="mt-6 space-y-3 border-t border-lit-line pt-6 text-sm">
                <div className="flex justify-between">
                  <dt className="text-lit-steel">Товары</dt>
                  <dd className="text-lit-white tabular-nums">
                    {formatPrice(subtotal)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-lit-steel">Скидка по промокоду</dt>
                    <dd className="text-lit-mint tabular-nums">
                      −{formatPrice(discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-lit-steel">Доставка</dt>
                  <dd className="text-lit-white tabular-nums">
                    {shipping === 0 ? "Бесплатно" : formatPrice(shipping)}
                  </dd>
                </div>
              </dl>

              {untilFreeShipping > 0 && (
                <div className="mt-4 rounded-xl border border-lit-line bg-lit-ink/50 p-3">
                  <p className="text-xs text-lit-steel">
                    До бесплатной доставки{" "}
                    <span className="font-semibold text-lit-mint">
                      {formatPrice(untilFreeShipping)}
                    </span>
                  </p>
                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-lit-hover"
                    role="img"
                    aria-label={`До бесплатной доставки осталось ${formatPrice(untilFreeShipping)}`}
                  >
                    <div
                      className="h-full rounded-full bg-lit-mint transition-[width] duration-500"
                      style={{
                        width: `${Math.min(100, ((subtotal - discount) / FREE_SHIPPING_FROM) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-baseline justify-between border-t border-lit-line pt-6">
                <span className="text-sm text-lit-steel">К оплате</span>
                <span className="font-heading text-3xl text-lit-white tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>

              <Button
                asChild
                size="lg"
                className="mt-6 w-full rounded-full bg-lit-mint py-7 text-base font-semibold text-lit-ink transition-shadow hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)]"
              >
                <Link href="/checkout">
                  Оформить заказ
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>

              <p className="mt-4 text-center text-xs text-lit-steel">
                Оплата на сайте — демонстрационная. Реальный платёжный шлюз не
                подключён.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** Русские окончания: 1 банка / 2 банки / 5 банок. */
function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
