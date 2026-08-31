import type { MetadataRoute } from "next";
import { SEED_FLAVORS } from "@/lib/seed-flavors";

export const SITE_URL = "https://litenergy.ru";

/**
 * Карта сайта.
 *
 * Попадают только страницы, которые существуют на сервере: статические разделы
 * и стартовые вкусы. Вкусы, добавленные через интерфейс, живут в localStorage
 * конкретного браузера — сервер о них не знает, и в карте сайта им не место.
 * Корзина, оформление и страница успеха исключены намеренно: индексировать
 * шаги оформления незачем.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${SITE_URL}/flavors`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/collabs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contacts`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const flavorRoutes: MetadataRoute.Sitemap = SEED_FLAVORS.map((flavor) => ({
    url: `${SITE_URL}/flavors/${flavor.slug}`,
    lastModified: new Date(flavor.createdAt),
    changeFrequency: "monthly",
    priority: 0.8,
    images: [`${SITE_URL}${flavor.image}`],
  }));

  return [...staticRoutes, ...flavorRoutes];
}
