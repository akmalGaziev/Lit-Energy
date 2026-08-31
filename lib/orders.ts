import type { Order } from "@/types";

/**
 * Хранение оформленных заказов.
 *
 * Как и каталог вкусов, сейчас лежит в localStorage. Интерфейс
 * OrderRepository описывает контракт, чтобы замена на реальный бэкенд
 * не потребовала правок страниц.
 */

const ORDERS_KEY = "lit-energy:orders:v1";
const LAST_ORDER_KEY = "lit-energy:last-order:v1";

export interface OrderRepository {
  save(order: Order): Promise<void>;
  list(): Promise<Order[]>;
  getLast(): Promise<Order | null>;
}

function readOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

export const localOrderRepository: OrderRepository = {
  async save(order) {
    if (typeof window === "undefined") return;
    try {
      // Держим только последние 20 заказов — квота localStorage не резиновая.
      const all = [order, ...readOrders()].slice(0, 20);
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
      window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      /* приватный режим — заказ не сохранится локально, но уже оформлен */
    }
  },

  async list() {
    return readOrders();
  },

  async getLast() {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(LAST_ORDER_KEY);
      return raw ? (JSON.parse(raw) as Order) : null;
    } catch {
      return null;
    }
  },
};

/** Человекочитаемый номер заказа: LIT-8F3K2. */
export function generateOrderId(): string {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `LIT-${suffix}`;
}
