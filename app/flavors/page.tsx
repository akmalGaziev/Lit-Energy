import type { Metadata } from "next";
import { FlavorsCatalog } from "./flavors-catalog";

export const metadata: Metadata = {
  title: "Каталог вкусов",
  description:
    "Все вкусы Lit Energy: Zero Sugar, Classic и лимитированные серии. 450 мл, честный состав, доставка по России.",
};

export default function FlavorsPage() {
  return <FlavorsCatalog />;
}
