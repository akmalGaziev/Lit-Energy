"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Плавный параллакс фонового слоя.
 *
 * Слой смещается по вертикали, пока секция проходит через вьюпорт.
 * Значение догоняет цель линейной интерполяцией в rAF-цикле, поэтому движение
 * мягкое и не дёргается на инерционном скролле тачпада. Цикл засыпает, как
 * только слой доехал до цели, — вхолостую кадры не жжём.
 *
 * Внутри два узла, и это принципиально: внешний (frame) только измеряется и
 * никогда не двигается, внутренний двигается и никогда не измеряется. Если
 * измерять тот же узел, который сдвигаешь, getBoundingClientRect возвращает
 * уже смещённые координаты, прогресс сходится в неподвижную точку — и
 * параллакс замирает.
 *
 * При prefers-reduced-motion слой рендерится статично.
 *
 * Оборачивать нужно ТОЛЬКО фоновые слои: контент не должен уезжать
 * из-под курсора и ломать попадание по ссылкам.
 */
export function ParallaxLayer({
  children,
  className,
  /** Амплитуда сдвига в пикселях за полный проход секции. */
  distance = 80,
  /** Инвертировать направление. */
  invert = false,
  /**
   * true — слой чисто декоративный и скрывается от скринридеров.
   * Ставьте false, если внутри лежит содержательная картинка с alt.
   */
  decorative = true,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
  invert?: boolean;
  decorative?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const frameNode = frame.current;
    const layerNode = layer.current;
    if (!frameNode || !layerNode) return;

    const from = invert ? distance : -distance;
    const to = invert ? -distance : distance;

    let current = from;
    let target = from;
    let raf = 0;

    const measure = () => {
      const rect = frameNode.getBoundingClientRect();
      const viewport = window.innerHeight;
      // 0 — слой только входит снизу, 1 — только что вышел сверху.
      const travel = viewport + rect.height;
      const progress =
        travel === 0 ? 0 : (viewport - rect.top) / travel;
      const clamped = Math.min(Math.max(progress, 0), 1);
      target = from + (to - from) * clamped;
    };

    const tick = () => {
      current += (target - current) * 0.12;
      layerNode.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
      if (Math.abs(target - current) > 0.15) {
        raf = requestAnimationFrame(tick);
      } else {
        // Доехали — доводим точно и останавливаем цикл до следующего скролла.
        current = target;
        layerNode.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
        raf = 0;
      }
    };

    const wake = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Первый кадр ставим без анимации, чтобы слой не «влетал» при загрузке.
    measure();
    current = target;
    layerNode.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [distance, invert, reduce]);

  return (
    <div
      ref={frame}
      aria-hidden={decorative || undefined}
      className={cn("pointer-events-none", className)}
    >
      <div
        ref={layer}
        className="size-full"
        style={reduce ? undefined : { willChange: "transform" }}
      >
        {children}
      </div>
    </div>
  );
}
