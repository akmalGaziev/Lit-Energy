"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tag = "div" | "section" | "li" | "article" | "header";

/**
 * Появление блока при попадании в вьюпорт: fade + сдвиг вверх.
 *
 * Собственный IntersectionObserver вместо whileInView из framer-motion — ради
 * подстраховки. Анимация прячет контент до срабатывания наблюдателя, и если тот
 * по любой причине не сработает, блок останется невидимым — это отказ уже не
 * анимации, а самого содержимого. Поэтому здесь есть таймер: через 1.2 секунды
 * блок показывается в любом случае, сработал наблюдатель или нет.
 *
 * При prefers-reduced-motion разметка отдаётся сразу видимой, без классов.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  /** Задержка в секундах — для лестницы в списках. */
  delay?: number;
  as?: Tag;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("lit-reveal-in");
      return;
    }

    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      node.classList.add("lit-reveal-in");
    };

    // Страховка: контент обязан появиться, даже если наблюдатель промолчал.
    const fallback = window.setTimeout(show, 1200);

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        show();
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(node);

    return () => {
      window.clearTimeout(fallback);
      io.disconnect();
    };
  }, []);

  const Tag = as;
  return (
    <Tag
      // @ts-expect-error — ref сужается до конкретного тега в рантайме
      ref={ref}
      className={cn("lit-reveal", className)}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </Tag>
  );
}

/** Заголовок секции: надзаголовок мятой + крупный конденсированный H2. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.28em] text-lit-mint uppercase">
          <span
            aria-hidden="true"
            className={cn(
              "h-px w-8 bg-lit-mint/60",
              align === "center" && "hidden",
            )}
          />
          {eyebrow}
        </p>
      )}
      <h2 className="lit-slant text-4xl leading-[0.95] text-lit-white sm:text-5xl md:text-6xl">
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-6 text-base leading-relaxed text-lit-steel sm:text-lg",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
