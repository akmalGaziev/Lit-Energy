import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Оформление заказа",
  description:
    "Оформление заказа Lit Energy: доставка по России, курьер, самовывоз или почта.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
