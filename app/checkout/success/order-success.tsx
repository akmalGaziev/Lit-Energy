"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Package, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CanImage } from "@/components/blocks/can-image";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal } from "@/components/blocks/reveal";
import { LitBolt } from "@/components/blocks/lit-logo";
import { localOrderRepository } from "@/lib/orders";
import { PAYMENT_LABEL } from "@/lib/payment";
import { PACK_DISCOUNT, formatPrice, readableAccent } from "@/lib/flavors";
import type { DeliveryMethod, Order } from "@/types";

const DELIVERY_LABEL: Record<DeliveryMethod, string> = {
  courier: "Курьером",
  pickup: "Самовывоз",
  post: "Почтой России",
};

export function OrderSuccess() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    localOrderRepository.getLast().then((last) => {
      setOrder(last);
      setLoaded(true);
    });
  }, []);

  if (loaded && !order) {
    return (
      <div className="mx-auto flex min-h-[70svh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <h1 className="lit-slant font-heading text-5xl text-lit-white uppercase">
          Заказ не найден
        </h1>
        <p className="mt-5 text-lit-steel">
          Похоже, страница открыта напрямую. Оформите заказ в корзине — и мы
          покажем здесь его номер.
        </p>
        <Button
          asChild
          size="lg"
          className="mt-8 rounded-full bg-lit-mint px-8 font-semibold text-lit-ink hover:bg-lit-mint-deep"
        >
          <Link href="/shop">В магазин</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Готово"
        title={
          <>
            Заказ
            <span className="text-lit-mint"> принят</span>
          </>
        }
        description="Мы уже собираем упаковку. Номер заказа и трек-номер придут на почту."
      />

      <section className="py-12 md:py-20">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-lit-mint/25 bg-lit-graphite/60 p-8 text-center backdrop-blur">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-lit-mint/12 blur-[90px]"
              />
              <span className="relative mx-auto flex size-16 items-center justify-center rounded-2xl bg-lit-mint/12 ring-1 ring-lit-mint/30">
                <LitBolt className="size-8 text-lit-mint" />
              </span>

              <p className="relative mt-6 text-xs font-semibold tracking-[0.24em] text-lit-steel uppercase">
                Номер заказа
              </p>
              <div className="relative mt-2 flex items-center justify-center gap-2">
                <p className="font-heading text-4xl text-lit-white">
                  {order?.id ?? "…"}
                </p>
                {order && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(order.id);
                      toast.success("Номер скопирован");
                    }}
                    aria-label="Скопировать номер заказа"
                    className="rounded-lg p-2 text-lit-steel transition-colors hover:text-lit-mint"
                  >
                    <Copy className="size-4" />
                  </button>
                )}
              </div>

              <p className="relative mx-auto mt-6 max-w-md text-sm leading-relaxed text-lit-steel">
                Платёжный шлюз на демо-сайте не подключён: деньги не списаны и
                счёт не выставлен. Менеджер свяжется с вами по телефону и
                пришлёт ссылку на оплату.
              </p>
            </div>
          </Reveal>

          {order && (
            <>
              <Reveal delay={0.08} className="mt-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoCard
                    Icon={Truck}
                    title="Доставка"
                    lines={[
                      DELIVERY_LABEL[order.delivery],
                      `${order.customer.city}, ${order.customer.address}`,
                    ]}
                  />
                  <InfoCard
                    Icon={Package}
                    title="Оплата"
                    lines={[
                      PAYMENT_LABEL[order.payment],
                      `Итого ${formatPrice(order.total)}`,
                    ]}
                  />
                </div>
              </Reveal>

              <Reveal delay={0.12} className="mt-6">
                <div className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                  <h2 className="text-lg text-lit-white">Состав заказа</h2>
                  <ul className="mt-5 space-y-3">
                    {order.items.map((item) => {
                      const accent = readableAccent(item.accentColor);
                      const off = PACK_DISCOUNT[item.packSize] ?? 0;
                      const line =
                        Math.round(
                          item.unitPrice * item.packSize * (1 - off),
                        ) * item.quantity;
                      return (
                        <li key={item.key} className="flex items-center gap-3">
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-lit-ink/60">
                            <CanImage
                              src={item.image}
                              alt=""
                              fill
                              sizes="48px"
                              className="object-contain p-1"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 truncate text-sm text-lit-white">
                              <span
                                aria-hidden="true"
                                className="size-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: accent }}
                              />
                              {item.name}
                            </span>
                            <span className="block text-xs text-lit-steel">
                              {item.packSize} шт × {item.quantity}
                            </span>
                          </span>
                          <span className="shrink-0 text-sm text-lit-white tabular-nums">
                            {formatPrice(line)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <ol className="mt-8 space-y-4 border-t border-lit-line pt-6">
                    {[
                      "Заказ принят — вы здесь",
                      "Менеджер подтверждает состав и адрес",
                      "Собираем упаковку и передаём в доставку",
                      "Трек-номер приходит на почту",
                    ].map((step, i) => (
                      <li key={step} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={
                            i === 0
                              ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-lit-mint text-lit-ink"
                              : "flex size-6 shrink-0 items-center justify-center rounded-full border border-lit-line-strong text-xs text-lit-steel"
                          }
                        >
                          {i === 0 ? <Check className="size-3.5" /> : i + 1}
                        </span>
                        <span
                          className={
                            i === 0
                              ? "text-sm text-lit-white"
                              : "text-sm text-lit-steel"
                          }
                        >
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            </>
          )}

          <Reveal delay={0.16} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="w-full rounded-full bg-lit-mint py-6 font-semibold text-lit-ink hover:bg-lit-mint-deep sm:w-auto"
            >
              <Link href="/shop">Заказать ещё</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full rounded-full border-lit-line-strong bg-transparent py-6 font-semibold text-lit-white hover:border-lit-mint/50 hover:text-lit-mint sm:w-auto"
            >
              <Link href="/">На главную</Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function InfoCard({
  Icon,
  title,
  lines,
}: {
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  lines: string[];
}) {
  return (
    <div className="rounded-2xl border border-lit-line bg-lit-graphite/50 p-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
        <Icon className="size-4" />
      </span>
      <h3 className="mt-4 text-xs font-semibold tracking-[0.2em] text-lit-steel uppercase">
        {title}
      </h3>
      {lines.map((line) => (
        <p key={line} className="mt-1.5 text-sm text-lit-white">
          {line}
        </p>
      ))}
    </div>
  );
}
