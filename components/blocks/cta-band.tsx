"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParallaxLayer } from "@/components/blocks/parallax";
import { Reveal } from "@/components/blocks/reveal";
import { LitBolt } from "@/components/blocks/lit-logo";
import { FREE_SHIPPING_FROM } from "@/context/cart-context";
import { formatPrice } from "@/lib/flavors";

/** Финальный призыв: крупный блок с фоном-пламенем. */
export function CtaBand() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="lit-dark-band relative overflow-hidden rounded-3xl border border-lit-mint/20">
            {/* Слой выше контейнера, чтобы сдвиг не обнажал кромку */}
            <ParallaxLayer
              distance={44}
              className="absolute inset-x-0 -inset-y-[16%]"
            >
              <div className="relative size-full">
                <Image
                  src="/images/brand-flame.jpg"
                  alt=""
                  aria-hidden="true"
                  fill
                  quality={70}
                  sizes="(max-width: 1280px) 95vw, 1280px"
                  className="object-cover"
                />
              </div>
            </ParallaxLayer>
            <div className="absolute inset-0 bg-lit-ink/70" />

            <div className="relative flex flex-col items-center gap-8 px-6 py-16 text-center md:py-24">
              <LitBolt className="size-10 text-lit-mint drop-shadow-[0_0_24px_rgba(15,233,192,.6)]" />

              <h2 className="lit-slant max-w-3xl font-heading text-4xl leading-[0.95] text-lit-white uppercase sm:text-6xl md:text-7xl">
                Хватит терпеть
                <br />
                <span className="text-lit-mint">приторное</span>
              </h2>

              <p className="max-w-xl text-base leading-relaxed text-lit-steel sm:text-lg">
                Собери свою упаковку из любых вкусов. Шесть банок — минус 10%,
                двенадцать — минус 18%. Доставим по всей России.
              </p>

              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="w-full rounded-full bg-lit-mint px-8 py-6 text-base font-semibold text-lit-ink transition-shadow hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)] sm:w-auto"
                >
                  <Link href="/shop">
                    В магазин
                    <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="w-full rounded-full border-lit-line-strong bg-transparent px-8 py-6 text-base font-semibold text-lit-white hover:border-lit-mint/50 hover:bg-lit-mint/10 hover:text-lit-mint sm:w-auto"
                >
                  <Link href="/flavors">Выбрать вкус</Link>
                </Button>
              </div>

              <p className="flex items-center gap-2 text-sm text-lit-steel">
                <Truck className="size-4 text-lit-mint" aria-hidden="true" />
                Бесплатная доставка от {formatPrice(FREE_SHIPPING_FROM)}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
