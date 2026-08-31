import type { MetadataRoute } from "next";
import { SITE_URL } from "./sitemap";

/**
 * Закрываем от индексации шаги оформления: там нет содержания для поиска,
 * а страница успеха ещё и привязана к конкретному заказу.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cart", "/checkout"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
