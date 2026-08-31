import { LitBolt } from "@/components/blocks/lit-logo";
import { cn } from "@/lib/utils";

/**
 * Бегущая строка с фактами о продукте — ритмическая пауза между секциями.
 *
 * Лента дублируется дважды и едет на -50%: в момент, когда первая копия
 * уходит влево целиком, вторая оказывается ровно на её месте, поэтому шов
 * не виден. Дубль помечен aria-hidden, чтобы скринридер не читал текст дважды.
 *
 * Анимация чисто на CSS: она не зависит от JS и сама останавливается при
 * prefers-reduced-motion.
 */
export function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  const strip = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="lit-marquee-track flex shrink-0 items-center gap-10 pr-10"
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex shrink-0 items-center gap-10 font-heading text-2xl tracking-tight whitespace-nowrap text-lit-white uppercase sm:text-3xl"
        >
          {item}
          <LitBolt className="size-4 shrink-0 text-lit-mint" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={cn(
        "lit-marquee relative flex overflow-hidden border-y border-lit-line bg-lit-graphite/40 py-5",
        className,
      )}
    >
      {strip(false)}
      {strip(true)}

      {/* Растушёвка по краям, чтобы лента уходила в фон, а не обрывалась */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r from-lit-ink to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l from-lit-ink to-transparent"
      />
    </div>
  );
}
