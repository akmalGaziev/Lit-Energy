import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lit Energy",
    short_name: "Lit",
    description:
      "Энергетики Lit Energy: мятный Original без сахара, лимитки и коллаборации.",
    start_url: "/",
    display: "standalone",
    background_color: "#04110F",
    theme_color: "#04110F",
    lang: "ru",
    categories: ["shopping", "food"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
