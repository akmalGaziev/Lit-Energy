import type { Metadata } from "next";
import { OrderSuccess } from "./order-success";

export const metadata: Metadata = {
  title: "Заказ оформлен",
  description: "Спасибо за заказ Lit Energy.",
  robots: { index: false },
};

export default function CheckoutSuccessPage() {
  return <OrderSuccess />;
}
