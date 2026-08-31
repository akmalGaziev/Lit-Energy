"use client";

import { ThemeProvider as NextThemeProvider, useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useIsHydrated } from "@/context/flavors-context";
import { cn } from "@/lib/utils";

/**
 * Провайдер темы.
 *
 * attribute="class" вешает на <html> класс `light` или `dark`. В globals.css
 * тёмная тема живёт в `:root`, поэтому класс `dark` ничего не переопределяет,
 * а `light` включает светлый набор токенов. Бренд тёмный по умолчанию, но
 * системную настройку уважаем.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemeProvider>
  );
}

/**
 * Переключатель светлой и тёмной темы.
 *
 * До гидратации реальная тема неизвестна (её ставит инлайн-скрипт
 * next-themes), поэтому кнопка рендерится в нейтральном состоянии — иначе
 * разметка сервера и клиента разойдётся.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useIsHydrated();
  const isLight = hydrated && resolvedTheme === "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={
        hydrated
          ? isLight
            ? "Включить тёмную тему"
            : "Включить светлую тему"
          : "Переключить тему"
      }
      aria-pressed={hydrated ? isLight : undefined}
      className={cn(
        "relative flex size-10 items-center justify-center rounded-xl text-lit-steel transition-colors hover:text-lit-mint",
        className,
      )}
    >
      {/* Обе иконки в потоке, чтобы кнопка не прыгала при переключении */}
      <Sun
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-all duration-300",
          isLight ? "scale-0 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-all duration-300",
          isLight ? "scale-100 rotate-0 opacity-100" : "scale-0 rotate-90 opacity-0",
        )}
      />
    </button>
  );
}
