"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollExpandMediaProps {
  mediaType?: "image" | "video";
  /** Банка или кадр, который раскрывается по мере прокрутки. */
  mediaSrc: string;
  /** Постер для видео. Для mediaType="image" не используется. */
  posterSrc?: string;
  /** Тёмный фон за раскрывающимся медиа. */
  bgImageSrc: string;
  title?: string;
  date?: string;
  /** Подпись-подсказка под заголовком. */
  scrollToExpand?: string;
  /** "contain" для банки с прозрачным фоном, "cover" для полного кадра. */
  mediaFit?: "cover" | "contain";
  mediaAlt?: string;
  children?: ReactNode;
}

/**
 * Hero со скролл-раскрытием.
 *
 * Секция высокая, а её содержимое липкое: пока страница прокручивается сквозь
 * секцию, банка вырастает во всю ширину, а заголовок и дата разъезжаются в
 * стороны. Скролл при этом остаётся полностью нативным.
 *
 * Ранняя версия перехватывала колесо и touchmove, чтобы «удержать» экран до
 * конца раскрытия. От этого отказался: захват скролла ломает инерцию на
 * тач-устройствах, конфликтует с жестом «назад», мешает клавиатуре и
 * скринридерам, а любая ошибка в обработчике оставляет страницу без
 * прокрутки вообще. Липкая секция даёт ту же картинку без единого риска.
 *
 * JS здесь только выставляет прогресс 0..1 в CSS-переменную --p, а все
 * размеры и сдвиги считает CSS. Поэтому раскрытие само подстраивается под
 * ширину экрана, а при выключенном JS видно корректный первый кадр.
 *
 * Композиция слоистая: крупная типографика лежит ПОЗАДИ банки и банка сама её
 * перекрывает. Изначально заголовок шёл поверх медиа с mix-blend-difference,
 * но поверх мятной банки этот режим красит белый текст в грязно-розовый и
 * роняет контраст. Слои дают тот же эффект «текст и продукт в одном кадре»,
 * читаются в любой момент прокрутки и не зависят от цвета банки.
 */
export default function ScrollExpandMedia({
  mediaType = "image",
  mediaSrc,
  posterSrc,
  bgImageSrc,
  title,
  date,
  scrollToExpand,
  mediaFit = "contain",
  mediaAlt = "",
  children,
}: ScrollExpandMediaProps) {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = track.current;
    if (!node) return;

    // При «меньше движения» показываем сразу финальный кадр.
    if (reduce) {
      node.style.setProperty("--p", "1");
      return;
    }

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = node.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel <= 0 ? 1 : -rect.top / travel;
      node.style.setProperty("--p", String(Math.min(Math.max(progress, 0), 1)));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduce]);

  const [firstWord, ...restWords] = (title ?? "").split(" ");
  const rest = restWords.join(" ");

  return (
    <section
      className="lit-dark-band lit-hero relative"
      aria-label={
        title ? `${title} — вступительный экран` : "Вступительный экран"
      }
    >
      {/* Дорожка анимации: её длина и есть путь, за который банка раскрывается */}
      <div ref={track} className="relative h-[240svh]">
        <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden">
          {/* Фон: тёмный чёрно-хромовый визуал, гаснет по мере раскрытия */}
          <div className="lit-hero-bg absolute inset-0">
            <Image
              src={bgImageSrc}
              alt=""
              aria-hidden="true"
              fill
              priority
              quality={70}
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-lit-ink/60" />
            <div className="lit-grid-bg absolute inset-0 opacity-40" />
          </div>

          {/* Раскрывающееся медиа — поверх типографики */}
          <div className="lit-hero-media relative z-20">
            <div className="relative size-full">
              {mediaType === "video" ? (
                <video
                  src={mediaSrc}
                  poster={posterSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className={cn(
                    "size-full",
                    mediaFit === "cover" ? "object-cover" : "object-contain",
                  )}
                />
              ) : (
                <Image
                  src={mediaSrc}
                  alt={mediaAlt}
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 768px) 92vw, 1150px"
                  className={cn(
                    "drop-shadow-[0_40px_90px_rgba(15,233,192,.28)]",
                    mediaFit === "cover" ? "object-cover" : "object-contain",
                  )}
                />
              )}
            </div>
          </div>

          {/* Заголовок и дата: лежат позади банки и разъезжаются в стороны */}
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
            {date && (
              <p className="lit-hero-date font-heading text-sm tracking-[0.28em] text-lit-aqua uppercase sm:text-xl md:text-2xl">
                {date}
              </p>
            )}
            <h1 className="lit-hero-title lit-slant mt-2 font-heading text-5xl leading-[0.9] text-lit-white uppercase sm:text-7xl md:text-8xl">
              {firstWord}{" "}
              {rest && <span className="text-lit-mint">{rest}</span>}
            </h1>
          </div>

          {/* Подсказка о прокрутке — гаснет, как только раскрытие пошло */}
          {scrollToExpand && (
            <div className="lit-hero-hint absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-3">
              <span className="text-xs font-medium tracking-[0.28em] text-lit-mint uppercase">
                {scrollToExpand}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-5 items-start justify-center rounded-full border border-lit-mint/40 p-1"
              >
                <span className="lit-hero-wheel block size-1 rounded-full bg-lit-mint" />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Вступительный блок — обычный поток: наезжает на закреплённый экран */}
      <div className="relative z-30 bg-lit-ink px-6 pt-20 pb-28">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </div>
    </section>
  );
}
