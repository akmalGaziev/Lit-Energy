import type { Order, PaymentMethod } from "@/types";

/**
 * Модуль оплаты.
 *
 * Реальный платёжный шлюз здесь НЕ подключён — это осознанная заглушка.
 * Интеграция вынесена за интерфейс PaymentProvider, чтобы подключение
 * ЮKassa / Tinkoff / Stripe свелось к новой реализации этого интерфейса
 * и одной строке в `paymentProvider` — без правок форм и страниц.
 */

export interface PaymentIntent {
  orderId: string;
  /** Сумма к списанию в рублях. */
  amount: number;
  method: PaymentMethod;
  customerEmail: string;
}

export type PaymentStatus = "succeeded" | "pending" | "failed";

export interface PaymentResult {
  status: PaymentStatus;
  /** Текст для пользователя. */
  message: string;
  /** Идентификатор платежа на стороне провайдера. */
  providerRef?: string;
  /** Куда redirect'ить для 3-D Secure или страницы банка. */
  redirectUrl?: string;
}

export interface PaymentProvider {
  readonly name: string;
  createPayment(intent: PaymentIntent): Promise<PaymentResult>;
}

/** Понятные подписи способов оплаты. */
export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  card: "Картой онлайн",
  sbp: "СБП по QR-коду",
  cash: "Наличными при получении",
};

/**
 * Заглушка. Ничего не списывает и никуда не ходит — только помечает заказ
 * принятым и честно сообщает об этом пользователю.
 */
export const stubPaymentProvider: PaymentProvider = {
  name: "lit-stub",

  async createPayment(intent) {
    // Небольшая задержка, чтобы состояние «отправляем» было заметно.
    await new Promise((resolve) => setTimeout(resolve, 700));

    if (intent.method === "cash") {
      return {
        status: "pending",
        message:
          "Заказ принят. Оплата наличными курьеру при получении — ничего платить сейчас не нужно.",
        providerRef: `cash-${intent.orderId}`,
      };
    }

    return {
      status: "pending",
      message:
        "Заказ принят. Платёжный шлюз на демо-сайте не подключён: деньги не списаны, счёт не выставлен. Менеджер свяжется с вами и пришлёт ссылку на оплату.",
      providerRef: `demo-${intent.orderId}`,
    };
  },
};

/** Провайдер, который использует приложение. Точка подмены при интеграции. */
export const paymentProvider: PaymentProvider = stubPaymentProvider;

/** Единая точка входа для оформления оплаты по заказу. */
export function payForOrder(order: Order): Promise<PaymentResult> {
  return paymentProvider.createPayment({
    orderId: order.id,
    amount: order.total,
    method: order.payment,
    customerEmail: order.customer.email,
  });
}
