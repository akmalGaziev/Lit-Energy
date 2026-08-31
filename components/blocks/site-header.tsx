"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LitLogo } from "@/components/blocks/lit-logo";
import { ThemeToggle } from "@/components/blocks/theme-toggle";
import { useCart } from "@/context/cart-context";
import { useFlavors } from "@/context/flavors-context";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  /** У пункта есть выпадающий список вкусов. */
  hasDropdown?: boolean;
}

const NAV: NavItem[] = [
  { href: "/", label: "Главная" },
  { href: "/flavors", label: "Вкусы", hasDropdown: true },
  { href: "/shop", label: "Магазин" },
  { href: "/collabs", label: "Коллаборации" },
  { href: "/about", label: "О бренде" },
  { href: "/contacts", label: "Контакты" },
];

/**
 * Подписка на скролл окна для useSyncExternalStore. Так «уплотнённое»
 * состояние шапки читается напрямую из DOM, без setState в эффекте и без
 * лишнего рендера при первой отрисовке.
 */
function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Активен ли пункт: точное совпадение для «/», префикс — для остальных. */
function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { flavors } = useFlavors();
  const { totalCans, bumpToken } = useCart();
  const reduce = useReducedMotion();

  const condensed = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 24,
    () => false,
  );
  const [flavorsOpen, setFlavorsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Переход по ссылке закрывает и дропдаун, и полноэкранное меню.
  const closeMenus = useCallback(() => {
    setFlavorsOpen(false);
    setMobileOpen(false);
  }, []);

  // Пока открыто полноэкранное меню, страница под ним не скроллится.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  // Escape закрывает и меню, и дропдаун.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      setFlavorsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Клик вне дропдауна закрывает его.
  useEffect(() => {
    if (!flavorsOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node))
        setFlavorsOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [flavorsOpen]);

  const openDropdown = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setFlavorsOpen(true);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFlavorsOpen(false), 160);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-full bg-lit-mint px-5 py-2 font-semibold text-lit-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100"
      >
        Перейти к содержимому
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
          condensed
            ? "border-lit-line bg-lit-ink/80 py-2 shadow-[0_8px_40px_-24px_rgba(15,233,192,.5)] backdrop-blur-xl"
            : "border-transparent bg-lit-ink/30 py-4 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6">
          <Link
            href="/"
            aria-label="Lit Energy — на главную"
            className="shrink-0 rounded-xl"
          >
            <LitLogo />
          </Link>

          {/* --- Десктопная навигация --- */}
          <nav aria-label="Основная навигация" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li
                    key={item.href}
                    className="relative"
                    ref={item.hasDropdown ? dropdownRef : undefined}
                    onMouseEnter={item.hasDropdown ? openDropdown : undefined}
                    onMouseLeave={item.hasDropdown ? scheduleClose : undefined}
                  >
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        onClick={closeMenus}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative rounded-full px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "text-lit-mint"
                            : "text-lit-steel hover:text-lit-white",
                        )}
                      >
                        {item.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="animate-lit-pulse absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-lit-mint"
                          />
                        )}
                      </Link>
                      {item.hasDropdown && (
                        <button
                          type="button"
                          aria-label="Показать список вкусов"
                          aria-expanded={flavorsOpen}
                          onClick={() => setFlavorsOpen((v) => !v)}
                          className="-ml-1 rounded-full p-1 text-lit-steel transition-colors hover:text-lit-mint"
                        >
                          <ChevronDown
                            className={cn(
                              "size-4 transition-transform duration-200",
                              flavorsOpen && "rotate-180",
                            )}
                          />
                        </button>
                      )}
                    </div>

                    {item.hasDropdown && (
                      <AnimatePresence>
                        {flavorsOpen && (
                          <motion.div
                            initial={
                              reduce ? { opacity: 1 } : { opacity: 0, y: 10 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              reduce ? { opacity: 1 } : { opacity: 0, y: 6 }
                            }
                            transition={{ duration: 0.18 }}
                            onMouseEnter={openDropdown}
                            onMouseLeave={scheduleClose}
                            className="absolute top-full left-1/2 z-50 mt-3 w-80 -translate-x-1/2 overflow-hidden rounded-2xl border border-lit-line bg-lit-graphite/95 p-2 shadow-2xl backdrop-blur-xl"
                          >
                            <ul>
                              {flavors.map((flavor) => (
                                <li key={flavor.id}>
                                  <Link
                                    href={`/flavors/${flavor.slug}`}
                                    onClick={closeMenus}
                                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-lit-hover"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="size-2.5 shrink-0 rounded-full ring-4 transition-all"
                                      style={{
                                        backgroundColor: flavor.accentColor,
                                        boxShadow: `0 0 12px ${flavor.accentColor}80`,
                                        // @ts-expect-error — CSS-переменная в inline-стиле
                                        "--tw-ring-color": `${flavor.accentColor}1f`,
                                      }}
                                    />
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate text-sm font-medium text-lit-white">
                                        {flavor.name}
                                      </span>
                                      <span className="block truncate text-xs text-lit-steel">
                                        {flavor.shortDescription}
                                      </span>
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                            <Link
                              href="/flavors"
                              onClick={closeMenus}
                              className="mt-1 block rounded-xl border border-lit-mint/25 px-3 py-2.5 text-center text-sm font-semibold text-lit-mint transition-colors hover:bg-lit-mint/10"
                            >
                              Весь каталог вкусов
                            </Link>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* --- Правый блок --- */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle className="hidden sm:flex" />
            <CartButton totalCans={totalCans} bumpToken={bumpToken} />

            <Button
              asChild
              size="lg"
              className="hidden rounded-full bg-lit-mint px-6 font-semibold text-lit-ink transition-shadow hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)] sm:inline-flex"
            >
              <Link href="/shop">Купить</Link>
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Открыть меню"
              aria-expanded={mobileOpen}
              className="rounded-xl p-2 text-lit-white transition-colors hover:text-lit-mint lg:hidden"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}

/** Иконка корзины со счётчиком; счётчик подпрыгивает при добавлении. */
function CartButton({
  totalCans,
  bumpToken,
}: {
  totalCans: number;
  bumpToken: number;
}) {
  const reduce = useReducedMotion();

  return (
    <Link
      href="/cart"
      aria-label={
        totalCans > 0 ? `Корзина, ${totalCans} банок` : "Корзина пуста"
      }
      className="relative rounded-xl p-2.5 text-lit-white transition-colors hover:text-lit-mint"
    >
      <ShoppingCart className="size-5" />
      <AnimatePresence>
        {totalCans > 0 && (
          <motion.span
            key={reduce ? "static" : bumpToken}
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={
              reduce
                ? { scale: 1, opacity: 1 }
                : { scale: [0.4, 1.35, 1], opacity: 1 }
            }
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-lit-mint px-1.5 text-[11px] leading-5 font-bold text-lit-ink"
          >
            {totalCans > 99 ? "99+" : totalCans}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

/** Полноэкранное мобильное меню со stagger-появлением пунктов. */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { flavors } = useFlavors();
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Меню сайта"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-60 flex flex-col overflow-y-auto bg-lit-ink/98 backdrop-blur-2xl lg:hidden"
        >
          <div className="flex items-center justify-between px-6 py-4">
            <LitLogo />
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть меню"
                className="rounded-xl p-2 text-lit-white transition-colors hover:text-lit-mint"
              >
                <X className="size-6" />
              </button>
            </div>
          </div>

          <nav aria-label="Мобильная навигация" className="flex-1 px-6 py-6">
            <ul className="space-y-1">
              {NAV.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <motion.li
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: reduce ? 0 : 0.06 + i * 0.055,
                      duration: 0.4,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "lit-slant block py-2 font-heading text-4xl uppercase transition-colors",
                        active
                          ? "text-lit-mint lit-text-glow"
                          : "text-lit-white hover:text-lit-mint",
                      )}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                );
              })}
            </ul>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.42, duration: 0.4 }}
              className="mt-10"
            >
              <p className="mb-3 text-xs font-semibold tracking-[0.24em] text-lit-steel uppercase">
                Вкусы
              </p>
              <ul className="grid grid-cols-2 gap-2">
                {flavors.map((flavor) => (
                  <li key={flavor.id}>
                    <Link
                      href={`/flavors/${flavor.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-xl border border-lit-line bg-lit-graphite/60 px-3 py-2.5 text-sm text-lit-white"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: flavor.accentColor,
                          boxShadow: `0 0 10px ${flavor.accentColor}99`,
                        }}
                      />
                      <span className="truncate">{flavor.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                size="lg"
                className="mt-6 w-full rounded-full bg-lit-mint py-6 text-base font-semibold text-lit-ink hover:bg-lit-mint-deep"
              >
                <Link href="/shop" onClick={onClose}>
                  Купить Lit Energy
                </Link>
              </Button>
            </motion.div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
