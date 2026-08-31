"use client";

import Link from "next/link";
import { Camera, CirclePlay, Music2, Send } from "lucide-react";
import { LitLogo } from "@/components/blocks/lit-logo";
import { useFlavors } from "@/context/flavors-context";

const COMPANY = [
  { href: "/about", label: "О бренде" },
  { href: "/collabs", label: "Коллаборации" },
  { href: "/shop", label: "Магазин" },
  { href: "/contacts", label: "Контакты" },
];

const SOCIALS = [
  { href: "https://t.me", label: "Telegram", Icon: Send },
  { href: "https://instagram.com", label: "Instagram", Icon: Camera },
  { href: "https://youtube.com", label: "YouTube", Icon: CirclePlay },
  { href: "https://tiktok.com", label: "TikTok", Icon: Music2 },
];

export function SiteFooter() {
  const { flavors } = useFlavors();
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto border-t border-lit-line bg-lit-graphite/40">
      <div
        aria-hidden="true"
        className="lit-grid-bg pointer-events-none absolute inset-0 opacity-40"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Бренд */}
          <div>
            <LitLogo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-lit-steel">
              Ток вместо сахара. Энергетики, которые честно говорят, что внутри,
              и не притворяются лимонадом.
            </p>
            <ul className="mt-6 flex gap-2">
              {SOCIALS.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-10 items-center justify-center rounded-xl border border-lit-line bg-lit-ink/60 text-lit-steel transition-all hover:-translate-y-0.5 hover:border-lit-mint/40 hover:text-lit-mint"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Вкусы */}
          <nav aria-label="Вкусы">
            <h2 className="mb-5 text-sm font-semibold tracking-[0.22em] text-lit-white uppercase">
              Вкусы
            </h2>
            <ul className="space-y-3">
              {flavors.map((flavor) => (
                <li key={flavor.id}>
                  <Link
                    href={`/flavors/${flavor.slug}`}
                    className="group flex items-center gap-2.5 text-sm text-lit-steel transition-colors hover:text-lit-mint"
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: flavor.accentColor }}
                    />
                    {flavor.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Компания */}
          <nav aria-label="Компания">
            <h2 className="mb-5 text-sm font-semibold tracking-[0.22em] text-lit-white uppercase">
              Компания
            </h2>
            <ul className="space-y-3">
              {COMPANY.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-lit-steel transition-colors hover:text-lit-mint"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Контакты */}
          <div>
            <h2 className="mb-5 text-sm font-semibold tracking-[0.22em] text-lit-white uppercase">
              Связь
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="tel:+78005553535"
                  className="text-lit-steel transition-colors hover:text-lit-mint"
                >
                  8 800 555-35-35
                </a>
              </li>
              <li>
                <a
                  href="mailto:hi@litenergy.ru"
                  className="text-lit-steel transition-colors hover:text-lit-mint"
                >
                  hi@litenergy.ru
                </a>
              </li>
              <li className="text-lit-steel">
                Москва, Дербеневская наб., 7с22
              </li>
              <li className="text-lit-steel">Ежедневно 10:00 — 22:00</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 rounded-2xl border border-lit-line bg-lit-ink/50 p-5">
          <p className="text-xs leading-relaxed text-lit-steel">
            <strong className="font-semibold text-lit-white">Важно.</strong>{" "}
            Безалкогольный тонизирующий напиток. Не рекомендуется детям до 18
            лет, беременным и кормящим женщинам, людям с чувствительностью к
            кофеину, повышенным давлением и нарушениями сна. Не смешивать с
            алкоголем. Не более двух банок в сутки. Не является лекарственным
            средством и не заменяет полноценное питание.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-lit-line pt-8 text-xs text-lit-steel sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Lit Energy. Все права защищены.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/contacts" className="transition-colors hover:text-lit-mint">
                Оферта
              </Link>
            </li>
            <li>
              <Link href="/contacts" className="transition-colors hover:text-lit-mint">
                Политика конфиденциальности
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-lit-mint">
                Производство
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
