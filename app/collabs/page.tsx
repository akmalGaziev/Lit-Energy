import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/page-hero";
import { CollabShowcase } from "@/components/blocks/collab-showcase";
import { CtaBand } from "@/components/blocks/cta-band";
import { Reveal } from "@/components/blocks/reveal";

export const metadata: Metadata = {
  title: "Коллаборации",
  description:
    "Совместные серии и лимитированные выпуски Lit Energy: Chrome Series, Arctic Lime и другие ограниченные тиражи.",
};

const RULES = [
  {
    title: "Один тираж",
    text: "Совместная серия варится один раз. Мы не повторяем лимитки, даже когда очень просят.",
  },
  {
    title: "Вкус придумываем вместе",
    text: "Партнёр приходит на дегустацию в нашу лабораторию и участвует в купаже. Это не наклейка на готовый напиток.",
  },
  {
    title: "Дизайн — от партнёра",
    text: "Банку рисует художник или райдер команды. Мы отвечаем только за то, чтобы это было читаемо на металле.",
  },
  {
    title: "Никаких чужих знаков",
    text: "Мы не размещаем на банках логотипы, права на которые нам не принадлежат, и не называем партнёром того, с кем не подписан договор.",
  },
];

export default function CollabsPage() {
  return (
    <>
      <PageHero
        eyebrow="Коллаборации"
        crumbs={[{ href: "/collabs", label: "Коллаборации" }]}
        title={
          <>
            Совместные
            <br />
            <span className="text-lit-mint">серии</span>
          </>
        }
        description="Варим ограниченные тиражи с теми, чей ритм нам близок: скейт-командами, ночными заездами, музыкантами. Каждая серия — отдельный вкус и отдельный цвет банки."
      />

      <CollabShowcase />

      {/* Как мы работаем */}
      <section className="border-t border-lit-line py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <h2 className="lit-slant text-4xl leading-[0.95] text-lit-white sm:text-5xl">
              Как устроена
              <span className="text-lit-mint"> совместная серия</span>
            </h2>
          </Reveal>

          <ul className="mt-14 grid gap-4 sm:grid-cols-2">
            {RULES.map((rule, i) => (
              <li key={rule.title}>
                <Reveal
                  delay={i * 0.06}
                  className="h-full rounded-2xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-lit-mint/40"
                >
                  <span className="font-heading text-3xl text-lit-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg text-lit-white normal-case">
                    {rule.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-lit-steel">
                    {rule.text}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
