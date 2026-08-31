"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type {
  CartItem,
  DeliveryMethod,
  Flavor,
  PackSize,
  Promo,
} from "@/types";
import { PACK_DISCOUNT } from "@/lib/flavors";
import {
  createMemoryStore,
  createPersistentStore,
} from "@/lib/persistent-store";
import { useIsHydrated } from "@/context/flavors-context";

/** Промокоды витрины. В реальном проекте приедут с бэкенда. */
export const PROMOS: Promo[] = [
  { code: "LIT10", percent: 10, label: "−10% на весь заказ" },
  { code: "ZEROSUGAR", percent: 15, label: "−15% на весь заказ" },
  { code: "NIGHTRIDE", percent: 20, label: "−20% для ночных заездов" },
];

/** Порог бесплатной доставки, ₽. */
export const FREE_SHIPPING_FROM = 3000;

/** Стоимость доставки по способам, ₽. Используется и корзиной, и чекаутом. */
export const SHIPPING_RATES = {
  courier: 349,
  pickup: 0,
  post: 249,
} as const satisfies Record<DeliveryMethod, number>;

/** Оценка доставки в корзине — до выбора способа считаем по курьеру. */
const SHIPPING_COST = SHIPPING_RATES.courier;

const cartStore = createPersistentStore<CartItem[]>({
  key: "lit-energy:cart:v1",
  fallback: [],
  parse(raw) {
    if (!Array.isArray(raw)) return null;
    return raw.filter(
      (i): i is CartItem =>
        typeof i === "object" &&
        i !== null &&
        typeof (i as CartItem).key === "string" &&
        typeof (i as CartItem).quantity === "number",
    );
  },
});

const promoStore = createPersistentStore<string | null>({
  key: "lit-energy:promo:v1",
  fallback: null,
  parse: (raw) =>
    typeof raw === "string" && PROMOS.some((p) => p.code === raw) ? raw : null,
});

/** Ошибка ввода промокода живёт только в текущей вкладке. */
const promoErrorStore = createMemoryStore<string | null>(null);

/**
 * Счётчик добавлений в корзину. Каждый инкремент перезапускает анимацию
 * счётчика в шапке — даже когда сама корзина внешне не изменилась.
 */
const bumpStore = createMemoryStore(0);

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  /** Общее число банок в корзине — цифра на иконке в хедере. */
  totalCans: number;
  /** Число позиций (строк) в корзине. */
  lineCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promo: Promo | null;
  promoError: string | null;
  /** Счётчик добавлений — им триггерится анимация иконки корзины. */
  bumpToken: number;
  add: (flavor: Flavor, packSize: PackSize, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  /** Убрать все позиции вкуса — нужно, когда вкус удаляют из каталога. */
  removeByFlavor: (flavorId: string) => number;
  clear: () => void;
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
  const promoCode = useSyncExternalStore(
    promoStore.subscribe,
    promoStore.getSnapshot,
    promoStore.getServerSnapshot,
  );
  const promoError = useSyncExternalStore(
    promoErrorStore.subscribe,
    promoErrorStore.getSnapshot,
    promoErrorStore.getServerSnapshot,
  );
  const bumpToken = useSyncExternalStore(
    bumpStore.subscribe,
    bumpStore.getSnapshot,
    bumpStore.getServerSnapshot,
  );
  const ready = useIsHydrated();

  const add = useCallback(
    (flavor: Flavor, packSize: PackSize, quantity = 1) => {
      const key = `${flavor.id}:${packSize}`;
      bumpStore.set((n) => n + 1);
      cartStore.set((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i,
          );
        }
        return [
          ...prev,
          {
            key,
            flavorId: flavor.id,
            slug: flavor.slug,
            name: flavor.name,
            image: flavor.image,
            accentColor: flavor.accentColor,
            unitPrice: flavor.price,
            packSize,
            quantity,
          },
        ];
      });
    },
    [],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    cartStore.set((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(quantity, 99) } : i,
          ),
    );
  }, []);

  const remove = useCallback((key: string) => {
    cartStore.set((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const removeByFlavor = useCallback((flavorId: string) => {
    let removed = 0;
    cartStore.set((prev) => {
      const next = prev.filter((i) => i.flavorId !== flavorId);
      removed = prev.length - next.length;
      return next;
    });
    return removed;
  }, []);

  const clear = useCallback(() => {
    cartStore.set([]);
    promoStore.set(null);
    promoErrorStore.set(null);
  }, []);

  const applyPromo = useCallback((code: string) => {
    const found = PROMOS.find(
      (p) => p.code.toLowerCase() === code.trim().toLowerCase(),
    );
    if (!found) {
      promoErrorStore.set("Такого промокода нет. Проверь раскладку.");
      return false;
    }
    promoStore.set(found.code);
    promoErrorStore.set(null);
    return true;
  }, []);

  const clearPromo = useCallback(() => {
    promoStore.set(null);
    promoErrorStore.set(null);
  }, []);

  const promo = useMemo(
    () => PROMOS.find((p) => p.code === promoCode) ?? null,
    [promoCode],
  );

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, i) => {
      const off = PACK_DISCOUNT[i.packSize] ?? 0;
      return acc + Math.round(i.unitPrice * i.packSize * (1 - off)) * i.quantity;
    }, 0);
    const totalCans = items.reduce((acc, i) => acc + i.packSize * i.quantity, 0);
    const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0;
    const shipping =
      items.length === 0 || subtotal - discount >= FREE_SHIPPING_FROM
        ? 0
        : SHIPPING_COST;
    return {
      subtotal,
      totalCans,
      discount,
      shipping,
      total: Math.max(0, subtotal - discount + shipping),
    };
  }, [items, promo]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      lineCount: items.length,
      promo,
      promoError,
      bumpToken,
      add,
      setQuantity,
      remove,
      removeByFlavor,
      clear,
      applyPromo,
      clearPromo,
      ...totals,
    }),
    [
      items,
      ready,
      promo,
      promoError,
      bumpToken,
      totals,
      add,
      setQuantity,
      remove,
      removeByFlavor,
      clear,
      applyPromo,
      clearPromo,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart должен использоваться внутри <CartProvider>");
  }
  return ctx;
}
