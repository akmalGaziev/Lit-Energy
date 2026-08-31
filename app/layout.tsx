import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/blocks/theme-toggle";
import { SiteHeader } from "@/components/blocks/site-header";
import { SiteFooter } from "@/components/blocks/site-footer";
import { CartProvider } from "@/context/cart-context";
import { FlavorsProvider } from "@/context/flavors-context";
import "./globals.css";

/**
 * Заголовки — Oswald: плотный конденсированный гротеск с кириллицей.
 * (Anton и Archivo Black из ТЗ кириллицу не поддерживают, а весь текст
 * сайта русский; фирменный наклон даём классом .lit-slant.)
 */
const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://litenergy.ru"),
  title: {
    default: "Lit Energy — ток вместо сахара",
    template: "%s · Lit Energy",
  },
  description:
    "Энергетики Lit Energy: мятный Original без сахара, лимитки и коллаборации. 450 мл, таурин 240 мг и кофеин 30 мг на 100 мл. Доставка по России.",
  keywords: [
    "энергетик",
    "Lit Energy",
    "zero sugar",
    "энергетический напиток",
    "таурин",
    "кофеин",
  ],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Lit Energy",
    title: "Lit Energy — ток вместо сахара",
    description:
      "Мятный Original без сахара, лимитированные серии и коллаборации. 450 мл чистой энергии.",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "Банка Lit Energy Original на тёмном фоне с фирменной надписью",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lit Energy — ток вместо сахара",
    description:
      "Мятный Original без сахара, лимитированные серии и коллаборации. 450 мл чистой энергии.",
    images: ["/images/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#04110F" },
    { media: "(prefers-color-scheme: light)", color: "#F4FFFD" },
  ],
  colorScheme: "dark light",
};

/**
 * Ставит класс темы до первой отрисовки, чтобы у выбравших светлую тему не
 * мигал тёмный экран.
 *
 * Собственный скрипт вместо встроенного в next-themes: React 19 не выполняет
 * <script>, отрендеренный внутри компонента, поэтому скрипт провайдера до
 * браузера не доезжает. Здесь он попадает в <head> серверной разметки
 * напрямую. Ключ хранилища и семантика значений те же, что у next-themes,
 * так что после гидратации провайдер подхватывает состояние без конфликта.
 */
const themeBootstrap = `(function(){try{
var t=localStorage.getItem("theme")||"dark";
if(t==="system"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}
document.documentElement.classList.add(t);
document.documentElement.style.colorScheme=t;
}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /* suppressHydrationWarning: класс темы появляется на <html> до гидратации,
       и React иначе ругается на расхождение разметки. */
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${oswald.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="flex min-h-full flex-col bg-lit-ink">
        <ThemeProvider>
          <FlavorsProvider>
            <CartProvider>
              <SiteHeader />
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteFooter />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  classNames: {
                    toast:
                      "!bg-lit-graphite !border-lit-line-strong !text-lit-white !rounded-2xl",
                    description: "!text-lit-steel",
                  },
                }}
              />
            </CartProvider>
          </FlavorsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
