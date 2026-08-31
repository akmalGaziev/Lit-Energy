"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LitBolt } from "@/components/blocks/lit-logo";

/**
 * Граница ошибок для всех страниц.
 *
 * Без неё падение любого клиентского компонента показывает системный экран
 * Next вместо сайта. Здесь пользователь остаётся в оформлении бренда и может
 * повторить попытку, не теряя корзину: reset перерисовывает только упавшую
 * ветку, состояние в localStorage не трогается.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // В проде сюда встаёт отправка в мониторинг (Sentry и подобные).
    console.error("Ошибка страницы:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[80svh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <LitBolt className="size-12 text-lit-mint drop-shadow-[0_0_24px_rgba(15,233,192,.6)]" />

      <h1 className="lit-slant mt-8 font-heading text-4xl text-lit-white uppercase sm:text-5xl">
        Что-то коротнуло
      </h1>

      <p className="mt-5 max-w-md text-lit-steel">
        Страница не смогла отрисоваться. Корзина и каталог на месте — попробуйте
        обновить, обычно этого достаточно.
      </p>

      {error.digest && (
        <p className="mt-4 font-mono text-xs text-lit-steel/70">
          Код ошибки: {error.digest}
        </p>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="lg"
          onClick={reset}
          className="rounded-full bg-lit-mint px-8 py-6 font-semibold text-lit-ink hover:bg-lit-mint-deep"
        >
          <RotateCcw className="mr-1 size-4" />
          Попробовать снова
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="rounded-full border-lit-line-strong bg-transparent px-8 py-6 font-semibold text-lit-white hover:border-lit-mint/50 hover:text-lit-mint"
        >
          <Link href="/">На главную</Link>
        </Button>
      </div>
    </div>
  );
}
