import type { Metadata } from "next";
import { ShopView } from "./shop-view";

export const metadata: Metadata = {
  title: "Магазин",
  description:
    "Купить Lit Energy: все вкусы, упаковки по 1, 6 и 12 банок, скидка за упаковку и бесплатная доставка от 3 000 ₽.",
};

export default function ShopPage() {
  return <ShopView />;
}
