import type { Flavor, FlavorCategory, FlavorDraft, SugarType } from "@/types";
import { SEED_FLAVORS } from "@/lib/seed-flavors";
import { createPersistentStore } from "@/lib/persistent-store";

/**
 * Слой доступа к данным о вкусах.
 *
 * UI не знает, откуда берутся вкусы: он работает только с интерфейсом
 * FlavorRepository. Сейчас под ним localStorage, завтра — HTTP к реальной БД.
 * Все методы асинхронные именно ради этого: переезд не потребует правок UI.
 */

const STORAGE_KEY = "lit-energy:flavors:v1";

/* ------------------------------------------------------------- вспомогалки */

/** Транслитерация кириллицы для slug: «Морозная ягода» -> «moroznaya-yagoda». */
const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
  ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
  я: "ya",
};

/** Делает URL-безопасный slug из произвольного названия. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .split("")
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * Гарантирует уникальность slug в каталоге: при коллизии добавляет -2, -3...
 * `ignoreId` нужен при редактировании, чтобы вкус не конфликтовал сам с собой.
 */
export function uniqueSlug(
  desired: string,
  existing: Flavor[],
  ignoreId?: string,
): string {
  const base = slugify(desired) || "flavor";
  const taken = new Set(
    existing.filter((f) => f.id !== ignoreId).map((f) => f.slug),
  );
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

/** Мягкая валидация HEX. Всё, что не похоже на цвет, откатываем к мяте. */
export function normalizeHex(value: string, fallback = "#0FE9C0"): string {
  const v = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) {
    return (
      "#" +
      v
        .slice(1)
        .split("")
        .map((c) => c + c)
        .join("")
        .toUpperCase()
    );
  }
  return fallback;
}

/** Осветление/затемнение HEX — для градиентов и hover-состояний акцента. */
export function shadeHex(hex: string, amount: number): string {
  const h = normalizeHex(hex).slice(1);
  const num = parseInt(h, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const mix = (c: number) =>
    Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return (
    "#" +
    [mix(r), mix(g), mix(b)]
      .map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * Относительная яркость по WCAG. Нужна, чтобы понять, какой текст класть
 * на плашку акцентного цвета — чёрный или белый.
 */
function luminance(hex: string): number {
  const h = normalizeHex(hex).slice(1);
  const num = parseInt(h, 16);
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * channel((num >> 16) & 255) +
    0.7152 * channel((num >> 8) & 255) +
    0.0722 * channel(num & 255)
  );
}

/**
 * Контрастный к акценту цвет текста: почти чёрный или почти белый.
 *
 * Считаем оба варианта и берём тот, что даёт больший контраст, а не сравниваем
 * яркость с порогом. Порог ошибается на насыщенных средних тонах: у малинового
 * #FF3B6B и фиолетового #9B7BFF яркость ниже отсечки, но чёрный текст на них
 * даёт 5.6:1 и 6.1:1 против 3.4:1 и 3.1:1 у белого.
 */
export function contrastInk(hex: string): string {
  const accent = luminance(hex);
  const againstDark = (accent + 0.05) / (LUM_INK + 0.05);
  const againstLight = (LUM_PAPER + 0.05) / (accent + 0.05);
  return againstDark >= againstLight ? "#04110F" : "#F4FFFD";
}

const LUM_INK = luminance("#04110F");
const LUM_PAPER = luminance("#F4FFFD");

/**
 * Акцент, безопасный для текста на тёмном фоне.
 * Если пользователь выбрал слишком тёмный цвет, подсвечиваем его до уровня,
 * на котором контраст с --lit-ink остаётся читаемым (>= 4.5:1).
 */
export function readableAccent(hex: string): string {
  let color = normalizeHex(hex);
  let guard = 0;
  // Яркость фона --lit-ink (#04110F) ~ 0.0046 -> нужен L >= ~0.196
  while (luminance(color) < 0.2 && guard < 24) {
    color = shadeHex(color, 0.12);
    guard += 1;
  }
  return color;
}

/* --------------------------------------------------------------- дефолты */

/** Состав по умолчанию — для вкусов, добавленных через интерфейс. */
export function defaultIngredients(flavor: {
  sugar: SugarType;
  caffeineMgPer100: number;
  taurineMgPer100: number;
}): string[] {
  return [
    "Вода питьевая подготовленная",
    ...(flavor.sugar === "classic" ? ["Сахар"] : []),
    "Регулятор кислотности: лимонная кислота",
    `Таурин ${flavor.taurineMgPer100} мг/100 мл`,
    `Кофеин ${flavor.caffeineMgPer100} мг/100 мл`,
    "Витамины B3, B5, B6, B12",
    ...(flavor.sugar === "zero"
      ? ["Подсластители: сукралоза, ацесульфам К"]
      : []),
    "Натуральные ароматизаторы",
  ];
}

/** Русские подписи категорий и сахара — используются во всём UI. */
export const CATEGORY_LABEL: Record<FlavorCategory, string> = {
  original: "Original",
  limited: "Limited",
  collab: "Collab",
};

export const SUGAR_LABEL: Record<SugarType, string> = {
  zero: "Zero Sugar",
  classic: "Classic",
};

/* ------------------------------------------------------------ репозиторий */

export interface FlavorRepository {
  list(): Promise<Flavor[]>;
  getBySlug(slug: string): Promise<Flavor | null>;
  create(draft: FlavorDraft): Promise<Flavor>;
  update(id: string, patch: Partial<FlavorDraft>): Promise<Flavor>;
  remove(id: string): Promise<void>;
  reset(): Promise<Flavor[]>;
}

function isFlavorArray(value: unknown): value is Flavor[] {
  return (
    Array.isArray(value) &&
    value.every(
      (f) =>
        typeof f === "object" &&
        f !== null &&
        typeof (f as Flavor).id === "string" &&
        typeof (f as Flavor).slug === "string",
    )
  );
}

/**
 * Каталог как внешний стор. Компоненты подписываются на него через
 * useSyncExternalStore, а репозиторий ниже — единственная точка записи.
 */
export const flavorsStore = createPersistentStore<Flavor[]>({
  key: STORAGE_KEY,
  fallback: SEED_FLAVORS,
  parse(raw) {
    if (!isFlavorArray(raw)) return null;
    // Сид всегда актуален: подмешиваем недостающие стартовые вкусы.
    const bySlug = new Map(raw.map((f) => [f.slug, f]));
    for (const seed of SEED_FLAVORS) {
      if (!bySlug.has(seed.slug)) bySlug.set(seed.slug, seed);
    }
    return [...bySlug.values()];
  },
});

/**
 * Реализация поверх localStorage.
 *
 * Читает синхронно, но наружу отдаёт промисы — чтобы сигнатуры совпадали с
 * будущей серверной реализацией. Единственная точка записи в каталог:
 * всё остальное только читает стор.
 */
export const localFlavorRepository: FlavorRepository = {
  async list() {
    return readAll();
  },

  async getBySlug(slug) {
    return readAll().find((f) => f.slug === slug) ?? null;
  },

  async create(draft) {
    const all = readAll();
    const flavor: Flavor = {
      ...draft,
      accentColor: normalizeHex(draft.accentColor),
      slug: uniqueSlug(draft.slug || draft.name, all),
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `flavor-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      ingredients: draft.ingredients?.length
        ? draft.ingredients
        : defaultIngredients(draft),
    };
    flavorsStore.set([...all, flavor]);
    return flavor;
  },

  async update(id, patch) {
    const all = readAll();
    const index = all.findIndex((f) => f.id === id);
    if (index === -1) throw new Error(`Вкус ${id} не найден`);

    const next: Flavor = {
      ...all[index],
      ...patch,
      slug: patch.slug ? uniqueSlug(patch.slug, all, id) : all[index].slug,
      accentColor: patch.accentColor
        ? normalizeHex(patch.accentColor)
        : all[index].accentColor,
    };

    flavorsStore.set(all.map((f, i) => (i === index ? next : f)));
    return next;
  },

  async remove(id) {
    const all = readAll();
    if (all.find((f) => f.id === id)?.isSeed) {
      throw new Error("Стартовые вкусы удалить нельзя");
    }
    flavorsStore.set(all.filter((f) => f.id !== id));
  },

  async reset() {
    flavorsStore.set(SEED_FLAVORS);
    return SEED_FLAVORS;
  },
};

/** Синхронный снимок каталога. */
export function readAll(): Flavor[] {
  return flavorsStore.getSnapshot();
}


/* ------------------------------------------------------------- выборки UI */

/** Фильтры каталога. Смешанная ось: сахар + категория, как в ТЗ. */
export type CatalogFilter = "all" | "zero" | "classic" | "limited";

export const CATALOG_FILTERS: { value: CatalogFilter; label: string }[] = [
  { value: "all", label: "Все вкусы" },
  { value: "zero", label: "Zero Sugar" },
  { value: "classic", label: "Classic" },
  { value: "limited", label: "Limited" },
];

export function filterFlavors(
  flavors: Flavor[],
  filter: CatalogFilter,
): Flavor[] {
  switch (filter) {
    case "zero":
      return flavors.filter((f) => f.sugar === "zero");
    case "classic":
      return flavors.filter((f) => f.sugar === "classic");
    case "limited":
      return flavors.filter(
        (f) => f.category === "limited" || f.category === "collab",
      );
    default:
      return flavors;
  }
}

/** Цена за упаковку с учётом скидки. */
export const PACK_DISCOUNT: Record<number, number> = {
  1: 0,
  6: 0.1,
  12: 0.18,
};

export function packPrice(unitPrice: number, packSize: number): number {
  const discount = PACK_DISCOUNT[packSize] ?? 0;
  return Math.round(unitPrice * packSize * (1 - discount));
}

/** «149 ₽» — единый формат цены по всему сайту. */
export function formatPrice(value: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(Math.round(value))} ₽`;
}
