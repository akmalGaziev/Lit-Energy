import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Внешние источники картинок.
     *
     * Unsplash — лайфстайл-кадры (лёд, спорт, ночной город, неон) в секциях,
     * где нет продуктовой съёмки. Остальные два хоста нужны потому, что в
     * модалке «Добавить вкус» изображение банки можно задать ссылкой:
     * без них next/image упадёт на произвольном URL.
     */
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "**.githubusercontent.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
    /**
     * В Next 16 по умолчанию разрешено только quality=75. Открываем ступени,
     * которые реально используем: 70 — для тяжёлых фонов, 90 — для банок.
     */
    qualities: [70, 75, 90],
  },
};

export default nextConfig;
