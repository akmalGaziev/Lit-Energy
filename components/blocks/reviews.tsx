"use client";

import { Quote, Star } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/blocks/reveal";

const REVIEWS = [
  {
    name: "Артём Лозовой",
    role: "Триатлет, Казань",
    initials: "АЛ",
    rating: 5,
    text: "Пью Original перед длинными велозаездами. Главное — не сушит и не даёт того провала через два часа, из-за которого я бросил другие энергетики. Мятный холод на жаре вообще спасение.",
    accent: "#0FE9C0",
  },
  {
    name: "Дарья Кичигина",
    role: "Тату-мастер, Санкт-Петербург",
    initials: "ДК",
    rating: 5,
    text: "У меня сеансы по шесть часов, и мне нужно что-то, что не липнет во рту. Frost Berry кислый ровно настолько, чтобы держать внимание. Банку растягиваю на весь сеанс.",
    accent: "#FF3B6B",
  },
  {
    name: "Марк Севостьянов",
    role: "Ночной курьер, Москва",
    initials: "МС",
    rating: 4,
    text: "Chrome Night беру на смены с полуночи. Работает честно, но лимитку не достать — разбирают за неделю. Верните в постоянную линейку, пожалуйста.",
    accent: "#9B7BFF",
  },
  {
    name: "Ника Валеева",
    role: "Скейтер, Екатеринбург",
    initials: "НВ",
    rating: 5,
    text: "Arctic Lime делали с нашими ребятами, и это слышно во вкусе — он не сладкий, а солёно-свежий. После двух часов на площадке заходит идеально.",
    accent: "#A8FF3E",
  },
  {
    name: "Илья Пантелеев",
    role: "Разработчик, Новосибирск",
    initials: "ИП",
    rating: 5,
    text: "Взял упаковку на 12 банок ради скидки, думал растяну на месяц. Ушло за две недели. Состав читаемый, кофеина ровно столько, чтобы не потерять сон окончательно.",
    accent: "#0FE9C0",
  },
  {
    name: "Соня Гартман",
    role: "Барменша, Сочи",
    initials: "СГ",
    rating: 4,
    text: "Citrus Shock единственный с сахаром, и это правильно: грейпфрут без него звучал бы никак. Использую как базу для безалкогольных коктейлей — гости не верят, что это энергетик.",
    accent: "#FFB020",
  },
];

/** Отзывы покупателей. */
export function Reviews() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Отзывы"
          align="center"
          title={
            <>
              Что говорят те,
              <br />
              <span className="text-lit-mint">кто уже пьёт</span>
            </>
          }
          description="Собрали реальные отзывы из карточек товара и Telegram-канала. Правим только опечатки."
        />

        <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((review, i) => (
            <li key={review.name} className="flex">
              <Reveal delay={i * 0.06} className="w-full">
                <figure
                  className="group relative flex h-full flex-col rounded-2xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1"
                  style={
                    { "--flavor-accent": review.accent } as React.CSSProperties
                  }
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-colors duration-300 group-hover:border-[var(--flavor-accent)]/45"
                  />
                  <Quote
                    aria-hidden="true"
                    className="size-7 shrink-0 opacity-30"
                    style={{ color: review.accent }}
                  />

                  <div
                    className="mt-4 flex gap-0.5"
                    aria-label={`Оценка ${review.rating} из 5`}
                  >
                    {Array.from({ length: 5 }, (_, s) => (
                      <Star
                        key={s}
                        aria-hidden="true"
                        className="size-4"
                        style={{
                          color: s < review.rating ? review.accent : undefined,
                          fill: s < review.rating ? review.accent : "none",
                          opacity: s < review.rating ? 1 : 0.25,
                        }}
                      />
                    ))}
                  </div>

                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-lit-steel">
                    {review.text}
                  </blockquote>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-lit-line pt-5">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      style={{
                        backgroundColor: `${review.accent}1f`,
                        color: review.accent,
                        boxShadow: `inset 0 0 0 1px ${review.accent}44`,
                      }}
                    >
                      {review.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-lit-white">
                        {review.name}
                      </span>
                      <span className="block text-xs text-lit-steel">
                        {review.role}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
