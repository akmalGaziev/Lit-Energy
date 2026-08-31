/**
 * Скелет на время загрузки маршрута.
 *
 * Повторяет каркас внутренних страниц — шапка раздела и сетка карточек, —
 * чтобы при переходе не было прыжка вёрстки. Пульсация отключается при
 * prefers-reduced-motion правилом в globals.css.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Загружаем страницу</span>

      {/* Шапка раздела */}
      <section className="border-b border-lit-line pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="h-3 w-28 animate-pulse rounded-full bg-lit-hover" />
          <div className="mt-6 h-12 w-3/4 animate-pulse rounded-2xl bg-lit-hover md:h-16" />
          <div className="mt-4 h-12 w-1/2 animate-pulse rounded-2xl bg-lit-hover md:h-16" />
          <div className="mt-8 h-4 w-2/3 max-w-xl animate-pulse rounded-full bg-lit-hover" />
        </div>
      </section>

      {/* Сетка карточек */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <li
                key={i}
                className="overflow-hidden rounded-2xl border border-lit-line bg-lit-graphite/40"
              >
                <div className="aspect-4/5 animate-pulse bg-lit-hover" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-1/2 animate-pulse rounded-full bg-lit-hover" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-lit-hover" />
                  <div className="h-3 w-4/5 animate-pulse rounded-full bg-lit-hover" />
                  <div className="h-10 w-full animate-pulse rounded-full bg-lit-hover" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
