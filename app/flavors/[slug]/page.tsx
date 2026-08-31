import type { Metadata } from "next";
import { SEED_FLAVORS } from "@/lib/seed-flavors";
import { FlavorDetail } from "./flavor-detail";

/**
 * Стартовые вкусы пререндерятся для поисковиков.
 * Вкусы, добавленные через интерфейс, живут в localStorage — их страницы
 * собираются на клиенте по тому же шаблону.
 */
export function generateStaticParams() {
  return SEED_FLAVORS.map((flavor) => ({ slug: flavor.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const flavor = SEED_FLAVORS.find((f) => f.slug === slug);

  if (!flavor) {
    return {
      title: "Вкус",
      description: "Страница вкуса Lit Energy.",
    };
  }

  return {
    title: `${flavor.name} — ${flavor.volumeMl} мл`,
    description: flavor.shortDescription,
    openGraph: {
      title: `Lit Energy ${flavor.name}`,
      description: flavor.shortDescription,
      images: [{ url: flavor.image }],
    },
  };
}

export default async function FlavorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <FlavorDetail slug={slug} />;
}
