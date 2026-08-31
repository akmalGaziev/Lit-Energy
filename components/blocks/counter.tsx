"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Число, которое досчитывается до значения, когда доезжает до экрана.
 *
 * Итоговое значение стоит в разметке сразу, а анимация только переписывает
 * текст по пути. Поэтому при выключенном JS, при prefers-reduced-motion и в
 * поиске всегда видно правильную цифру — «0» не покажется никогда.
 *
 * Пишем напрямую в DOM, а не через состояние: иначе каждый кадр вызывал бы
 * ререндер всей секции.
 */
export function Counter({
  to,
  duration = 1100,
}: {
  to: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const node = ref.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();

        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          // easeOutExpo: быстрый разгон и мягкая остановка на точном значении
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          node.textContent = String(Math.round(to * eased));
          if (t < 1) requestAnimationFrame(tick);
          else node.textContent = String(to);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    io.observe(node);
    return () => io.disconnect();
  }, [to, duration, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {to}
    </span>
  );
}
