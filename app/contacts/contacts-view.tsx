"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Camera,
  CirclePlay,
  Clock,
  Handshake,
  Loader2,
  Mail,
  MapPin,
  Music2,
  Phone,
  Send,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHero } from "@/components/blocks/page-hero";
import { Reveal } from "@/components/blocks/reveal";
import { cn } from "@/lib/utils";

const CONTACTS = [
  {
    Icon: Phone,
    label: "Телефон",
    value: "8 800 555-35-35",
    href: "tel:+78005553535",
    hint: "Бесплатно по России, ежедневно 10:00 — 22:00",
  },
  {
    Icon: Mail,
    label: "Почта",
    value: "hi@litenergy.ru",
    href: "mailto:hi@litenergy.ru",
    hint: "Отвечаем в течение рабочего дня",
  },
  {
    Icon: Handshake,
    label: "Коллаборации",
    value: "collabs@litenergy.ru",
    href: "mailto:collabs@litenergy.ru",
    hint: "Совместные серии, от 20 000 банок",
  },
  {
    Icon: Truck,
    label: "Опт и дистрибуция",
    value: "b2b@litenergy.ru",
    href: "mailto:b2b@litenergy.ru",
    hint: "Сети, кофейни, залы, вендинг",
  },
];

const SOCIALS = [
  { href: "https://t.me", label: "Telegram", Icon: Send },
  { href: "https://instagram.com", label: "Instagram", Icon: Camera },
  { href: "https://youtube.com", label: "YouTube", Icon: CirclePlay },
  { href: "https://tiktok.com", label: "TikTok", Icon: Music2 },
];

const schema = z.object({
  name: z.string().trim().min(2, "Как к вам обращаться?").max(80),
  email: z.email("Проверьте адрес — похоже, есть опечатка"),
  topic: z.enum(["order", "collab", "b2b", "quality", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Опишите вопрос подробнее — минимум 10 символов")
    .max(2000, "Максимум 2000 символов"),
});

type FormValues = z.infer<typeof schema>;

const TOPICS: { value: FormValues["topic"]; label: string }[] = [
  { value: "order", label: "Вопрос по заказу" },
  { value: "collab", label: "Предложить коллаборацию" },
  { value: "b2b", label: "Опт и дистрибуция" },
  { value: "quality", label: "Претензия к качеству" },
  { value: "other", label: "Другое" },
];

export function ContactsView() {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "order", message: "" },
    mode: "onBlur",
  });

  const topic = useWatch({ control, name: "topic" });
  const message = useWatch({ control, name: "message" });

  const onSubmit = async (values: FormValues) => {
    // Бэкенд не подключён: письмо никуда не уходит.
    await new Promise((resolve) => setTimeout(resolve, 600));
    toast.success("Сообщение отправлено", {
      description: `Спасибо, ${values.name}. Ответим на ${values.email} в течение рабочего дня.`,
    });
    reset();
  };

  return (
    <>
      <PageHero
        eyebrow="Контакты"
        crumbs={[{ href: "/contacts", label: "Контакты" }]}
        title={
          <>
            Напиши нам
            <br />
            <span className="text-lit-mint">по делу</span>
          </>
        }
        description="Читаем всё: и претензии, и идеи вкусов, и предложения о совместных сериях. Отвечает живой человек, а не автоответчик."
      />

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          {/* --- Контакты --- */}
          <div className="space-y-4">
            {CONTACTS.map(({ Icon, label, value, href, hint }, i) => (
              <Reveal key={label} delay={i * 0.06}>
                <a
                  href={href}
                  className="group flex gap-4 rounded-2xl border border-lit-line bg-lit-graphite/60 p-5 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-lit-mint/40"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs tracking-[0.2em] text-lit-steel uppercase">
                      {label}
                    </span>
                    <span className="mt-1 block truncate text-lg text-lit-white transition-colors group-hover:text-lit-mint">
                      {value}
                    </span>
                    <span className="mt-1 block text-xs text-lit-steel">
                      {hint}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}

            <Reveal delay={0.28}>
              <div className="rounded-2xl border border-lit-line bg-lit-graphite/60 p-5 backdrop-blur">
                <span className="flex size-11 items-center justify-center rounded-xl bg-lit-mint/10 text-lit-mint ring-1 ring-lit-mint/20">
                  <MapPin className="size-5" />
                </span>
                <p className="mt-4 text-xs tracking-[0.2em] text-lit-steel uppercase">
                  Офис и шоурум
                </p>
                <p className="mt-1.5 text-lg text-lit-white">
                  Москва, Дербеневская наб., 7с22
                </p>
                <p className="mt-3 flex items-center gap-2 text-sm text-lit-steel">
                  <Clock className="size-4 text-lit-mint" aria-hidden="true" />
                  Пн — Пт, 10:00 — 19:00. Самовывоз до 22:00
                </p>
                <p className="mt-4 border-t border-lit-line pt-4 text-xs leading-relaxed text-lit-steel">
                  ООО «Лит Энерджи», ИНН 7700000000, ОГРН 1157700000000.
                  Юридический адрес совпадает с фактическим.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.34}>
              <div className="rounded-2xl border border-lit-line bg-lit-graphite/60 p-5 backdrop-blur">
                <p className="text-xs tracking-[0.2em] text-lit-steel uppercase">
                  Соцсети
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {SOCIALS.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-lit-line bg-lit-ink/60 px-4 py-2.5 text-sm text-lit-steel transition-all hover:-translate-y-0.5 hover:border-lit-mint/40 hover:text-lit-mint"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* --- Форма --- */}
          <Reveal delay={0.1}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="rounded-3xl border border-lit-line bg-lit-graphite/60 p-6 backdrop-blur sm:p-8"
            >
              <h2 className="text-2xl text-lit-white">Форма обратной связи</h2>
              <p className="mt-2 text-sm text-lit-steel">
                Опишите вопрос — постараемся ответить в тот же день.
              </p>

              <div className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label
                      htmlFor="c-name"
                      className="mb-2 block text-sm font-medium text-lit-white"
                    >
                      Имя
                      <span className="ml-0.5 text-lit-mint" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="c-name"
                      autoComplete="name"
                      placeholder="Ника"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "c-name-error" : undefined}
                      className="border-lit-line-strong bg-lit-ink/60"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p
                        id="c-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label
                      htmlFor="c-email"
                      className="mb-2 block text-sm font-medium text-lit-white"
                    >
                      Email
                      <span className="ml-0.5 text-lit-mint" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="c-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "c-email-error" : undefined
                      }
                      className="border-lit-line-strong bg-lit-ink/60"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p
                        id="c-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="c-topic"
                    className="mb-2 block text-sm font-medium text-lit-white"
                  >
                    Тема обращения
                  </Label>
                  <Select
                    value={topic}
                    onValueChange={(v) =>
                      setValue("topic", v as FormValues["topic"])
                    }
                  >
                    <SelectTrigger
                      id="c-topic"
                      className="w-full border-lit-line-strong bg-lit-ink/60"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TOPICS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="c-message"
                    className="mb-2 block text-sm font-medium text-lit-white"
                  >
                    Сообщение
                    <span className="ml-0.5 text-lit-mint" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Textarea
                    id="c-message"
                    rows={6}
                    maxLength={2000}
                    placeholder="Расскажите, что случилось или что предлагаете."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "c-message-error" : "c-message-hint"
                    }
                    className="resize-y border-lit-line-strong bg-lit-ink/60"
                    {...register("message")}
                  />
                  {errors.message ? (
                    <p
                      id="c-message-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {errors.message.message}
                    </p>
                  ) : (
                    <p id="c-message-hint" className="mt-1.5 text-xs text-lit-steel">
                      {(message ?? "").length} / 2000
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className={cn(
                  "mt-8 w-full rounded-full bg-lit-mint py-7 text-base font-semibold text-lit-ink transition-shadow",
                  "hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)]",
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-1 size-5 animate-spin" />
                    Отправляем…
                  </>
                ) : (
                  <>
                    <Send className="mr-1 size-4" />
                    Отправить сообщение
                  </>
                )}
              </Button>

              <p className="mt-5 text-center text-xs leading-relaxed text-lit-steel">
                Форма демонстрационная: бэкенд не подключён, письмо никуда не
                уходит. Для реальной связи пишите на{" "}
                <a
                  href="mailto:hi@litenergy.ru"
                  className="font-semibold text-lit-mint underline-offset-4 hover:underline"
                >
                  hi@litenergy.ru
                </a>
                .
              </p>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
