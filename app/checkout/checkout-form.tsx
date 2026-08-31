"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CanImage } from "@/components/blocks/can-image";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal } from "@/components/blocks/reveal";
import {
  FREE_SHIPPING_FROM,
  SHIPPING_RATES,
  useCart,
} from "@/context/cart-context";
import { PACK_DISCOUNT, formatPrice, readableAccent } from "@/lib/flavors";
import { generateOrderId, localOrderRepository } from "@/lib/orders";
import { PAYMENT_LABEL, payForOrder } from "@/lib/payment";
import type { DeliveryMethod, Order, PaymentMethod } from "@/types";
import { cn } from "@/lib/utils";

const DELIVERY_OPTIONS: {
  value: DeliveryMethod;
  title: string;
  text: string;
  price: string;
}[] = [
  {
    value: "courier",
    title: "Курьер",
    text: "По Москве — на следующий день, по России — 2–5 дней",
    price: `${SHIPPING_RATES.courier} ₽`,
  },
  {
    value: "pickup",
    title: "Самовывоз",
    text: "Дербеневская наб., 7с22. Готов через 2 часа",
    price: "бесплатно",
  },
  {
    value: "post",
    title: "Почта России",
    text: "В любой населённый пункт, 5–14 дней",
    price: `${SHIPPING_RATES.post} ₽`,
  },
];

const PAYMENT_OPTIONS: { value: PaymentMethod; text: string }[] = [
  { value: "card", text: "Visa, Mastercard, МИР" },
  { value: "sbp", text: "Через приложение банка" },
  { value: "cash", text: "Только при курьерской доставке" },
];

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Как к вам обращаться?")
    .max(80, "Слишком длинное имя"),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9\s()-]{10,18}$/,
      "Телефон в формате +7 999 123-45-67",
    ),
  email: z.email("Проверьте адрес — похоже, есть опечатка"),
  city: z.string().trim().min(2, "Укажите город"),
  address: z.string().trim().min(5, "Укажите улицу, дом и квартиру"),
  delivery: z.enum(["courier", "pickup", "post"]),
  payment: z.enum(["card", "sbp", "cash"]),
  comment: z.string().trim().max(500, "Максимум 500 символов").optional(),
});

type FormValues = z.infer<typeof schema>;

export function CheckoutForm() {
  const router = useRouter();
  const { items, ready, subtotal, discount, promo, clear } = useCart();
  /*
   * После успешного оформления корзина очищается — и защита ниже увела бы
   * пользователя на /cart прямо во время перехода на страницу успеха.
   * Этот флаг снимает защиту, как только заказ отправлен.
   */
  const [placed, setPlaced] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      city: "",
      address: "",
      delivery: "courier",
      payment: "card",
      comment: "",
    },
    mode: "onBlur",
  });

  const delivery = useWatch({ control, name: "delivery" });
  const payment = useWatch({ control, name: "payment" });

  // Наличные возможны только курьеру — иначе сбрасываем на карту.
  useEffect(() => {
    if (delivery !== "courier" && payment === "cash") {
      setValue("payment", "card");
    }
  }, [delivery, payment, setValue]);

  // Самовывоз бесплатен всегда; остальное — бесплатно от порога.
  const shippingCost =
    subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_RATES[delivery];
  const total = Math.max(0, subtotal - discount + shippingCost);

  // Корзина пуста и заказ ещё не оформлен — на чекауте делать нечего.
  useEffect(() => {
    if (ready && items.length === 0 && !placed) router.replace("/cart");
  }, [ready, items.length, placed, router]);

  const onSubmit = async (values: FormValues) => {
    const order: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      items,
      customer: {
        name: values.name,
        phone: values.phone,
        email: values.email,
        city: values.city,
        address: values.address,
      },
      delivery: values.delivery,
      payment: values.payment,
      comment: values.comment,
      subtotal,
      discount,
      shipping: shippingCost,
      total,
      promoCode: promo?.code,
    };

    const result = await payForOrder(order);

    if (result.status === "failed") {
      toast.error("Не удалось оформить заказ", {
        description: result.message,
      });
      return;
    }

    await localOrderRepository.save(order);
    setPlaced(true);
    clear();
    router.push(`/checkout/success?order=${order.id}`);
  };

  if (ready && items.length === 0 && !placed) return null;

  return (
    <>
      <PageHero
        eyebrow="Оформление"
        crumbs={[
          { href: "/cart", label: "Корзина" },
          { href: "/checkout", label: "Оформление" },
        ]}
        title={
          <>
            Осталось
            <span className="text-lit-mint"> два шага</span>
          </>
        }
        description="Заполни данные — и банки поедут к тебе. Ничего лишнего не спрашиваем."
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="py-12 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          {/* --- Поля --- */}
          <div className="space-y-8">
            <Reveal>
              <fieldset className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                <legend className="px-2 text-xs font-semibold tracking-[0.22em] text-lit-mint uppercase">
                  Получатель
                </legend>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <TextField
                    id="co-name"
                    label="Имя и фамилия"
                    placeholder="Артём Лозовой"
                    autoComplete="name"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                  <TextField
                    id="co-phone"
                    label="Телефон"
                    type="tel"
                    inputMode="tel"
                    placeholder="+7 999 123-45-67"
                    autoComplete="tel"
                    error={errors.phone?.message}
                    {...register("phone")}
                  />
                  <div className="sm:col-span-2">
                    <TextField
                      id="co-email"
                      label="Email"
                      type="email"
                      inputMode="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      hint="Пришлём номер заказа и трек-номер"
                      error={errors.email?.message}
                      {...register("email")}
                    />
                  </div>
                </div>
              </fieldset>
            </Reveal>

            <Reveal delay={0.06}>
              <fieldset className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                <legend className="px-2 text-xs font-semibold tracking-[0.22em] text-lit-mint uppercase">
                  Адрес
                </legend>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <TextField
                    id="co-city"
                    label="Город"
                    placeholder="Москва"
                    autoComplete="address-level2"
                    error={errors.city?.message}
                    {...register("city")}
                  />
                  <TextField
                    id="co-address"
                    label="Улица, дом, квартира"
                    placeholder="Дербеневская наб., 7с22, кв. 15"
                    autoComplete="street-address"
                    error={errors.address?.message}
                    {...register("address")}
                  />
                </div>
              </fieldset>
            </Reveal>

            <Reveal delay={0.1}>
              <fieldset className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                <legend className="px-2 text-xs font-semibold tracking-[0.22em] text-lit-mint uppercase">
                  Доставка
                </legend>
                <RadioGroup
                  value={delivery}
                  onValueChange={(v) =>
                    setValue("delivery", v as DeliveryMethod, {
                      shouldValidate: true,
                    })
                  }
                  className="mt-4 grid gap-3"
                >
                  {DELIVERY_OPTIONS.map((option) => (
                    <Label
                      key={option.value}
                      htmlFor={`delivery-${option.value}`}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all",
                        delivery === option.value
                          ? "border-lit-mint bg-lit-mint/8"
                          : "border-lit-line-strong bg-lit-ink/40 hover:border-lit-mint/45",
                      )}
                    >
                      <RadioGroupItem
                        id={`delivery-${option.value}`}
                        value={option.value}
                        className="mt-0.5"
                      />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-lit-white">
                            {option.title}
                          </span>
                          <span className="text-sm text-lit-mint">
                            {option.price}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs font-normal text-lit-steel">
                          {option.text}
                        </span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>
            </Reveal>

            <Reveal delay={0.14}>
              <fieldset className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                <legend className="px-2 text-xs font-semibold tracking-[0.22em] text-lit-mint uppercase">
                  Оплата
                </legend>
                <RadioGroup
                  value={payment}
                  onValueChange={(v) =>
                    setValue("payment", v as PaymentMethod, {
                      shouldValidate: true,
                    })
                  }
                  className="mt-4 grid gap-3 sm:grid-cols-3"
                >
                  {PAYMENT_OPTIONS.map((option) => {
                    const disabled =
                      option.value === "cash" && delivery !== "courier";
                    return (
                      <Label
                        key={option.value}
                        htmlFor={`payment-${option.value}`}
                        className={cn(
                          "flex items-start gap-3 rounded-2xl border p-4 transition-all",
                          disabled
                            ? "cursor-not-allowed border-lit-line bg-lit-ink/20 opacity-45"
                            : "cursor-pointer",
                          !disabled && payment === option.value
                            ? "border-lit-mint bg-lit-mint/8"
                            : !disabled &&
                                "border-lit-line-strong bg-lit-ink/40 hover:border-lit-mint/45",
                        )}
                      >
                        <RadioGroupItem
                          id={`payment-${option.value}`}
                          value={option.value}
                          disabled={disabled}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-lit-white">
                            {PAYMENT_LABEL[option.value]}
                          </span>
                          <span className="mt-1 block text-xs font-normal text-lit-steel">
                            {option.text}
                          </span>
                        </span>
                      </Label>
                    );
                  })}
                </RadioGroup>

                <p className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/20 bg-amber-400/8 p-4 text-xs leading-relaxed text-amber-200/90">
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Платёжный шлюз на этом сайте не подключён. Заказ будет
                  оформлен, но деньги не спишутся — с вами свяжется менеджер.
                  Интеграция оплаты вынесена в отдельный модуль{" "}
                  <code className="font-mono">lib/payment.ts</code>.
                </p>
              </fieldset>
            </Reveal>

            <Reveal delay={0.18}>
              <fieldset className="rounded-3xl border border-lit-line bg-lit-graphite/50 p-6">
                <legend className="px-2 text-xs font-semibold tracking-[0.22em] text-lit-mint uppercase">
                  Комментарий
                </legend>
                <Label htmlFor="co-comment" className="sr-only">
                  Комментарий к заказу
                </Label>
                <Textarea
                  id="co-comment"
                  rows={3}
                  placeholder="Код домофона, удобное время, всё что важно"
                  className="mt-4 resize-none border-lit-line-strong bg-lit-ink/60"
                  {...register("comment")}
                />
                {errors.comment?.message && (
                  <p role="alert" className="mt-2 text-xs text-red-400">
                    {errors.comment.message}
                  </p>
                )}
              </fieldset>
            </Reveal>
          </div>

          {/* --- Сводка --- */}
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <div className="rounded-3xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur">
              <h2 className="text-xl text-lit-white">Ваш заказ</h2>

              <ul className="mt-5 space-y-3">
                {items.map((item) => {
                  const accent = readableAccent(item.accentColor);
                  const off = PACK_DISCOUNT[item.packSize] ?? 0;
                  const line =
                    Math.round(item.unitPrice * item.packSize * (1 - off)) *
                    item.quantity;
                  return (
                    <li key={item.key} className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-lit-ink/60">
                        <CanImage
                          src={item.image}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 truncate text-sm text-lit-white">
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          {item.name}
                        </span>
                        <span className="block text-xs text-lit-steel">
                          {item.packSize} шт × {item.quantity}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-lit-white tabular-nums">
                        {formatPrice(line)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-6 space-y-3 border-t border-lit-line pt-6 text-sm">
                <div className="flex justify-between">
                  <dt className="text-lit-steel">Товары</dt>
                  <dd className="text-lit-white tabular-nums">
                    {formatPrice(subtotal)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-lit-steel">
                      Промокод {promo?.code}
                    </dt>
                    <dd className="text-lit-mint tabular-nums">
                      −{formatPrice(discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-lit-steel">Доставка</dt>
                  <dd className="text-lit-white tabular-nums">
                    {shippingCost === 0
                      ? "Бесплатно"
                      : formatPrice(shippingCost)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex items-baseline justify-between border-t border-lit-line pt-6">
                <span className="text-sm text-lit-steel">К оплате</span>
                <span className="font-heading text-3xl text-lit-white tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="mt-6 w-full rounded-full bg-lit-mint py-7 text-base font-semibold text-lit-ink transition-shadow hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-1 size-5 animate-spin" />
                    Оформляем…
                  </>
                ) : (
                  <>
                    <Lock className="mr-1 size-4" />
                    Подтвердить заказ
                  </>
                )}
              </Button>

              <Link
                href="/cart"
                className="mt-4 flex items-center justify-center gap-1.5 text-sm text-lit-steel transition-colors hover:text-lit-mint"
              >
                <ArrowLeft className="size-3.5" />
                Вернуться в корзину
              </Link>

              <p className="mt-5 text-center text-xs leading-relaxed text-lit-steel">
                Нажимая кнопку, вы соглашаетесь с офертой и политикой обработки
                персональных данных.
              </p>
            </div>
          </Reveal>
        </div>
      </form>
    </>
  );
}

/* --------------------------------------------------------------- поле ввода */

function TextField({
  id,
  label,
  error,
  hint,
  className,
  ...props
}: React.ComponentProps<typeof Input> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block text-sm font-medium text-lit-white">
        {label}
        <span className="ml-0.5 text-lit-mint" aria-hidden="true">
          *
        </span>
      </Label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn("border-lit-line-strong bg-lit-ink/60", className)}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-lit-steel">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
