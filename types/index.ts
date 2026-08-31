/**
 * Доменные типы Lit Energy.
 * Здесь описано всё, чем обмениваются стор, UI и (в будущем) API.
 */

/** Содержание сахара. */
export type SugarType = "zero" | "classic";

/** Продуктовая категория SKU. */
export type FlavorCategory = "original" | "limited" | "collab";

/** Одна нота вкусового профиля — рисуется полоской в карточке вкуса. */
export interface FlavorNote {
  /** Название ноты: «Цитрус», «Хвоя», «Лёд». */
  label: string;
  /** Интенсивность 0–100. */
  intensity: number;
}

/** Вкус = SKU каталога. Одна запись рождает одну страницу /flavors/[slug]. */
export interface Flavor {
  id: string;
  /** Отображаемое название без слова «Lit Energy». */
  name: string;
  /** Часть URL: /flavors/<slug>. Уникален. */
  slug: string;
  /** До 200 символов — для карточек и dropdown навигации. */
  shortDescription: string;
  /** Полный текст для страницы вкуса. */
  description: string;
  /** HEX акцента. Подменяет мяту на личной странице вкуса. */
  accentColor: string;
  /** Путь в /public или абсолютный URL. */
  image: string;
  /** Объём банки, мл. */
  volumeMl: number;
  /** Кофеин, мг на 100 мл. */
  caffeineMgPer100: number;
  /** Таурин, мг на 100 мл. */
  taurineMgPer100: number;
  sugar: SugarType;
  category: FlavorCategory;
  /** Цена за банку, ₽. */
  price: number;
  /** Вкусовой профиль. У пользовательских вкусов может отсутствовать. */
  notes?: FlavorNote[];
  /** Состав. У пользовательских вкусов может отсутствовать — есть дефолт. */
  ingredients?: string[];
  /** ISO-дата создания. */
  createdAt: string;
  /** Стартовые вкусы из сида нельзя удалить из интерфейса. */
  isSeed?: boolean;
}

/** Черновик из модалки «Добавить вкус» — без служебных полей. */
export type FlavorDraft = Omit<Flavor, "id" | "createdAt" | "isSeed">;

/** Размер упаковки. Влияет на цену через скидку. */
export type PackSize = 1 | 6 | 12;

/** Позиция корзины. Один вкус в разных упаковках = разные позиции. */
export interface CartItem {
  /** Составной ключ: `${flavorId}:${packSize}`. */
  key: string;
  flavorId: string;
  slug: string;
  name: string;
  image: string;
  accentColor: string;
  /** Цена за одну банку на момент добавления, ₽. */
  unitPrice: number;
  packSize: PackSize;
  /** Количество упаковок. */
  quantity: number;
}

/** Промокод. */
export interface Promo {
  code: string;
  /** Скидка в процентах на итог. */
  percent: number;
  label: string;
}

export type DeliveryMethod = "courier" | "pickup" | "post";
export type PaymentMethod = "card" | "cash" | "sbp";

/** Данные оформленного заказа. */
export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  customer: {
    name: string;
    phone: string;
    email: string;
    city: string;
    address: string;
  };
  delivery: DeliveryMethod;
  payment: PaymentMethod;
  comment?: string;
  /** Сумма позиций без скидок доставки/промокода, ₽. */
  subtotal: number;
  /** Скидка по промокоду, ₽. */
  discount: number;
  /** Стоимость доставки, ₽. */
  shipping: number;
  /** Итог к оплате, ₽. */
  total: number;
  promoCode?: string;
}
