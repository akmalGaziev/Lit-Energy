import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = {
  title: "Корзина",
  description: "Ваш заказ Lit Energy: позиции, количество, промокод и итог.",
};

export default function CartPage() {
  return <CartView />;
}
