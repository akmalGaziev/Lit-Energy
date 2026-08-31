import type { Metadata } from "next";
import Image from "next/image";
import {
  Beaker,
  FlaskConical,
  Recycle,
  ScanLine,
  Snowflake,
  Thermometer,
} from "lucide-react";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";
import { BoltDivider } from "@/components/blocks/lit-logo";
import { CtaBand } from "@/components/blocks/cta-band";

export const metadata: Metadata = {
  title: "О бренде",
  description:
    "История Lit Energy: как из домашней варки на кухне вырос энергетик с честным составом. Философия бренда и производство.",
};

const TIMELINE = [
  {
    year: "2019",
    title: "Кухня в Балашихе",
    text: "Трое друзей, недовольных приторными энергетиками, начали смешивать свои варианты дома. Первые двадцать литров вылили — было невозможно пить.",
  },
  {
    year: "2021",
    title: "Первая варка на заводе",
    text: "Нашли контрактное производство в Подмосковье и сварили пробную партию в 3 000 банок. Разошлась за месяц по знакомым и городским кофейням.",
  },
  {
    year: "2023",
    title: "Original уходит в тираж",
    text: "Мятная формула без сахара стала основной. Появились первые полки в сетях и первый миллион проданных банок.",
  },
  {
    year: "2025",
    title: "Лимитки и коллаборации",
    text: "Запустили Chrome Series и совместные серии с командами. Пять вкусов в линейке, собственная лаборатория вкуса.",
  },
];

const PRINCIPLES = [
  {
    Icon: ScanLine,
    title: "Состав целиком на банке",
    text: "Никаких «фирменных комплексов» без расшифровки. Каждый компонент назван, каждая доза указана в мг на 100 мл.",
  },
  {
    Icon: Snowflake,
    title: "Сладость — не главное",
    text: "Мы сознательно недосахариваем. Энергетик должен освежать, а не оставлять плёнку во рту.",
  },
  {
    Icon: Thermometer,
    title: "Кофеин в рамках нормы",
    text: "Не больше 40 мг на 100 мл — верхний предел по техрегламенту. Мы держимся в районе 30 и не гонимся за рекордами.",
  },
  {
    Icon: Recycle,
    title: "Алюминий, а не пластик",
    text: "Банка перерабатывается бесконечно. Мы не выпускаем Lit Energy в ПЭТ и не планируем.",
  },
];

const PRODUCTION = [
  {
    Icon: FlaskConical,
    step: "01",
    title: "Вода",
    text: "Обратный осмос, УФ-обработка и обратная минерализация. Без этого мята звучит плоско.",
  },
  {
    Icon: Beaker,
    step: "02",
    title: "Купаж",
    text: "Экстракты и кислоты вводятся при +8 °C, чтобы не потерять летучие ароматические ноты.",
  },
  {
    Icon: Snowflake,
    step: "03",
    title: "Карбонизация",
    text: "5,2 г CO₂ на литр — плотный, колкий газ, который держится до последнего глотка.",
  },
  {
    Icon: ScanLine,
    step: "04",
    title: "Контроль",
    text: "Каждая партия проходит лабораторную проверку на кофеин, таурин и микробиологию. Протоколы храним три года.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="О бренде"
        crumbs={[{ href: "/about", label: "О бренде" }]}
        title={
          <>
            Начиналось
            <br />
            <span className="text-lit-mint">с испорченной партии</span>
          </>
        }
        description="Lit Energy — независимый российский бренд энергетиков. Мы не корпорация и не стартап с презентацией: мы просто варим то, что нам самим не надоедает пить."
      />

      {/* --- История --- */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <SectionHeading
              eyebrow="История"
              title={
                <>
                  Шесть лет
                  <br />
                  <span className="text-lit-mint">и много неудач</span>
                </>
              }
              description="Мы не пришли на рынок с инвестициями и маркетинговым планом. Пришли с раздражением от того, что все энергетики на полке одинаково сладкие."
            />

            <ol className="relative space-y-8 border-l border-lit-line-strong pl-8">
              {TIMELINE.map((entry, i) => (
                <li key={entry.year}>
                  <Reveal delay={i * 0.07}>
                    <span
                      aria-hidden="true"
                      className="absolute -left-[7px] mt-1.5 size-3.5 rounded-full border-2 border-lit-ink bg-lit-mint shadow-[0_0_14px_rgba(15,233,192,.7)]"
                    />
                    <p className="font-heading text-2xl leading-none text-lit-mint">
                      {entry.year}
                    </p>
                    <h3 className="mt-2 text-lg text-lit-white normal-case">
                      {entry.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-lit-steel">
                      {entry.text}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6">
        <BoltDivider />
      </div>

      {/* --- Философия --- */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Философия"
            align="center"
            title={
              <>
                Четыре правила,
                <br />
                <span className="text-lit-mint">которые не нарушаем</span>
              </>
            }
          />

          <ul className="mt-16 grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal
                  delay={i * 0.06}
                  className="group flex h-full gap-5 rounded-2xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-lit-mint/40"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
                    <Icon className="size-6" />
                  </span>
                  <span>
                    <h3 className="text-lg leading-snug text-lit-white normal-case">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-lit-steel">
                      {text}
                    </p>
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --- Производство --- */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <div
          aria-hidden="true"
          className="lit-grid-bg pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Производство"
            title={
              <>
                Как банка
                <br />
                <span className="text-lit-mint">становится банкой</span>
              </>
            }
            description="Варим на контрактной линии в Подмосковье. Полный цикл — от подготовки воды до укладки в короб — занимает шесть часов."
          />

          <div className="mt-16 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <ul className="grid gap-4 sm:grid-cols-2">
              {PRODUCTION.map(({ Icon, step, title, text }, i) => (
                <li key={step}>
                  <Reveal
                    delay={i * 0.06}
                    className="h-full rounded-2xl border border-lit-line bg-lit-graphite/60 p-5 backdrop-blur"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-heading text-2xl text-lit-faint">
                        {step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base text-lit-white normal-case">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-lit-steel">
                      {text}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal delay={0.12}>
              <div className="relative aspect-4/5 overflow-hidden rounded-3xl border border-lit-line">
                <Image
                  src="/images/scene-line.jpg"
                  alt="Фирменная графика: ряды банок Lit Energy на линии розлива"
                  fill
                  quality={75}
                  sizes="(max-width: 1024px) 90vw, 520px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-lit-ink via-lit-ink/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-heading text-2xl leading-none text-lit-white uppercase">
                    18 000 банок в час
                  </p>
                  <p className="mt-2 text-sm text-lit-steel">
                    Столько выдаёт линия на пике. Одна смена — примерно недельный
                    запас для всех наших точек.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
