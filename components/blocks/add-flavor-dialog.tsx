"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Link2, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { CanImage } from "@/components/blocks/can-image";
import { useFlavors } from "@/context/flavors-context";
import { defaultIngredients, slugify, uniqueSlug } from "@/lib/flavors";
import { cn } from "@/lib/utils";

/** Максимальная сторона загруженной картинки — бережём квоту localStorage. */
const MAX_IMAGE_SIDE = 900;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Минимум 2 символа")
    .max(40, "Максимум 40 символов"),
  slug: z
    .string()
    .trim()
    .min(2, "Минимум 2 символа")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Только латиница в нижнем регистре, цифры и дефис",
    ),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Слишком коротко — минимум 10 символов")
    .max(200, "Максимум 200 символов"),
  description: z
    .string()
    .trim()
    .min(20, "Расскажи о вкусе подробнее — минимум 20 символов"),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Нужен HEX вида #0FE9C0"),
  image: z.string().trim().min(1, "Добавь изображение банки"),
  volumeMl: z.coerce
    .number<number>()
    .int("Только целое число")
    .min(100, "Минимум 100 мл")
    .max(1500, "Максимум 1500 мл"),
  caffeineMgPer100: z.coerce
    .number<number>()
    .min(0, "Не может быть отрицательным")
    .max(40, "По ТР ТС не более 40 мг на 100 мл"),
  taurineMgPer100: z.coerce
    .number<number>()
    .min(0, "Не может быть отрицательным")
    .max(400, "Максимум 400 мг на 100 мл"),
  sugar: z.enum(["zero", "classic"]),
  category: z.enum(["original", "limited", "collab"]),
  price: z.coerce
    .number<number>()
    .min(1, "Цена должна быть больше нуля")
    .max(100000, "Слишком много даже для лимитки"),
});

type FormValues = z.input<typeof schema>;
type ParsedValues = z.output<typeof schema>;

const DEFAULTS: FormValues = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  accentColor: "#0FE9C0",
  image: "",
  volumeMl: 450,
  caffeineMgPer100: 30,
  taurineMgPer100: 240,
  sugar: "zero",
  category: "original",
  price: 159,
};

/**
 * Админ-модалка добавления вкуса.
 *
 * После сохранения вкус попадает в каталог, в dropdown навигации и получает
 * собственную страницу /flavors/[slug], собранную по шаблону из этих данных.
 */
export function AddFlavorDialog({
  children,
  onCreated,
}: {
  /** Кнопка-триггер. */
  children: ReactNode;
  onCreated?: (slug: string) => void;
}) {
  const { flavors, addFlavor } = useFlavors();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [uploading, setUploading] = useState(false);
  // Пока false, slug едет за названием. Первая ручная правка это выключает.
  const [slugTouched, setSlugTouched] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
    mode: "onBlur",
  });

  const name = useWatch({ control, name: "name" });
  const slug = useWatch({ control, name: "slug" });
  const accentColor = useWatch({ control, name: "accentColor" });
  const image = useWatch({ control, name: "image" });
  const shortDescription = useWatch({ control, name: "shortDescription" });

  const closeAndReset = () => {
    setOpen(false);
    setSlugTouched(false);
    setImageMode("upload");
    reset(DEFAULTS);
  };

  /** Файл -> сжатый data URL, чтобы не переполнить localStorage. */
  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Нужен файл изображения");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await shrinkImage(file);
      setValue("image", dataUrl, { shouldValidate: true });
    } catch {
      toast.error("Не удалось прочитать файл", {
        description: "Попробуй другой формат или вставь ссылку.",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (raw: FormValues) => {
    const values = schema.parse(raw) as ParsedValues;
    const slug = uniqueSlug(values.slug || values.name, flavors);

    const created = await addFlavor({
      ...values,
      slug,
      ingredients: defaultIngredients(values),
    });

    toast.success(`Вкус «${created.name}» добавлен`, {
      description: "Страница вкуса уже собрана и доступна в каталоге.",
    });

    closeAndReset();
    onCreated?.(created.slug);
    router.push(`/flavors/${created.slug}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : closeAndReset())}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent
        showCloseButton
        className="max-h-[92svh] w-full max-w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-lit-line-strong bg-lit-graphite p-0 text-lit-white ring-0 sm:max-w-3xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogHeader className="border-b border-lit-line p-6 text-left">
            <DialogTitle className="lit-slant font-heading text-3xl text-lit-white uppercase">
              Новый вкус
            </DialogTitle>
            <DialogDescription className="text-lit-steel">
              Заполни карточку — вкус появится в каталоге, в меню навигации и
              получит собственную страницу со своим акцентным цветом.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 p-6 md:grid-cols-[1fr_260px]">
            {/* ---------------- Левая колонка: поля ---------------- */}
            <div className="space-y-5">
              <Field
                label="Название вкуса"
                required
                error={errors.name?.message}
                htmlFor="flavor-name"
              >
                <Input
                  id="flavor-name"
                  placeholder="Frost Berry"
                  autoComplete="off"
                  className="border-lit-line-strong bg-lit-ink/60"
                  {...register("name", {
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      if (slugTouched) return;
                      setValue("slug", slugify(e.target.value));
                    },
                  })}
                />
              </Field>

              <Field
                label="Slug (URL)"
                required
                error={errors.slug?.message}
                htmlFor="flavor-slug"
                hint={`Адрес страницы: /flavors/${slug || "…"}`}
              >
                <Input
                  id="flavor-slug"
                  placeholder="frost-berry"
                  autoComplete="off"
                  className="border-lit-line-strong bg-lit-ink/60 font-mono text-sm"
                  {...register("slug", {
                    onChange: () => setSlugTouched(true),
                  })}
                />
              </Field>

              <Field
                label="Короткое описание"
                required
                error={errors.shortDescription?.message}
                htmlFor="flavor-short"
                hint={`${(shortDescription ?? "").length} / 200 — видно в карточке и меню`}
              >
                <Textarea
                  id="flavor-short"
                  rows={2}
                  maxLength={200}
                  placeholder="Замороженная лесная ягода с колким ментоловым финишем."
                  className="resize-none border-lit-line-strong bg-lit-ink/60"
                  {...register("shortDescription")}
                />
              </Field>

              <Field
                label="Полное описание"
                required
                error={errors.description?.message}
                htmlFor="flavor-full"
              >
                <Textarea
                  id="flavor-full"
                  rows={5}
                  placeholder="Расскажи, как вкус раскрывается, кому и когда он зайдёт."
                  className="resize-y border-lit-line-strong bg-lit-ink/60"
                  {...register("description")}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Объём, мл"
                  required
                  error={errors.volumeMl?.message}
                  htmlFor="flavor-volume"
                >
                  <Input
                    id="flavor-volume"
                    type="number"
                    inputMode="numeric"
                    min={100}
                    max={1500}
                    className="border-lit-line-strong bg-lit-ink/60"
                    {...register("volumeMl")}
                  />
                </Field>

                <Field
                  label="Цена за банку, ₽"
                  required
                  error={errors.price?.message}
                  htmlFor="flavor-price"
                >
                  <Input
                    id="flavor-price"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    className="border-lit-line-strong bg-lit-ink/60"
                    {...register("price")}
                  />
                </Field>

                <Field
                  label="Кофеин, мг / 100 мл"
                  required
                  error={errors.caffeineMgPer100?.message}
                  htmlFor="flavor-caffeine"
                >
                  <Input
                    id="flavor-caffeine"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={40}
                    className="border-lit-line-strong bg-lit-ink/60"
                    {...register("caffeineMgPer100")}
                  />
                </Field>

                <Field
                  label="Таурин, мг / 100 мл"
                  required
                  error={errors.taurineMgPer100?.message}
                  htmlFor="flavor-taurine"
                >
                  <Input
                    id="flavor-taurine"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={400}
                    className="border-lit-line-strong bg-lit-ink/60"
                    {...register("taurineMgPer100")}
                  />
                </Field>

                <Field label="Сахар" required error={errors.sugar?.message}>
                  <Controller
                    control={control}
                    name="sugar"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          aria-label="Содержание сахара"
                          className="w-full border-lit-line-strong bg-lit-ink/60"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="zero">Zero Sugar</SelectItem>
                          <SelectItem value="classic">Classic</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  label="Категория"
                  required
                  error={errors.category?.message}
                >
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          aria-label="Категория вкуса"
                          className="w-full border-lit-line-strong bg-lit-ink/60"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="original">Original</SelectItem>
                          <SelectItem value="limited">Limited</SelectItem>
                          <SelectItem value="collab">Collab</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            </div>

            {/* ---------------- Правая колонка: цвет и картинка ---------------- */}
            <div className="space-y-5">
              <Field
                label="Акцентный цвет"
                required
                error={errors.accentColor?.message}
                htmlFor="flavor-accent-hex"
                hint="Подменит мяту на странице этого вкуса"
              >
                <div className="flex items-center gap-2">
                  <Controller
                    control={control}
                    name="accentColor"
                    render={({ field }) => (
                      <input
                        type="color"
                        aria-label="Выбрать акцентный цвет"
                        value={field.value}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                        className="size-10 shrink-0 cursor-pointer rounded-lg border border-lit-line-strong bg-transparent p-1"
                      />
                    )}
                  />
                  <Input
                    id="flavor-accent-hex"
                    className="border-lit-line-strong bg-lit-ink/60 font-mono text-sm uppercase"
                    {...register("accentColor")}
                  />
                </div>
              </Field>

              <div>
                <span className="mb-2 block text-sm font-medium text-lit-white">
                  Изображение банки{" "}
                  <span className="text-lit-mint" aria-hidden="true">
                    *
                  </span>
                </span>

                <div
                  role="group"
                  aria-label="Способ добавления изображения"
                  className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-lit-line-strong bg-lit-ink/60 p-1"
                >
                  <ModeButton
                    active={imageMode === "upload"}
                    onClick={() => setImageMode("upload")}
                    icon={<Upload className="size-3.5" />}
                    label="Файл"
                  />
                  <ModeButton
                    active={imageMode === "url"}
                    onClick={() => setImageMode("url")}
                    icon={<Link2 className="size-3.5" />}
                    label="Ссылка"
                  />
                </div>

                {imageMode === "upload" ? (
                  <>
                    <input
                      ref={fileInput}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleFile(file);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-lit-line-strong bg-lit-ink/40 px-4 py-8 text-sm text-lit-steel transition-colors hover:border-lit-mint/50 hover:text-lit-mint"
                    >
                      {uploading ? (
                        <Loader2 className="size-5 animate-spin" />
                      ) : (
                        <ImagePlus className="size-5" />
                      )}
                      {uploading ? "Обрабатываем…" : "Выбрать файл"}
                      <span className="text-xs text-lit-steel">
                        PNG с прозрачным фоном, до {MAX_IMAGE_SIDE}px
                      </span>
                    </button>
                  </>
                ) : (
                  <Input
                    aria-label="Ссылка на изображение банки"
                    placeholder="https://images.unsplash.com/..."
                    className="border-lit-line-strong bg-lit-ink/60 text-sm"
                    {...register("image")}
                  />
                )}

                {errors.image?.message && (
                  <p role="alert" className="mt-2 text-xs text-red-400">
                    {errors.image.message}
                  </p>
                )}
              </div>

              {/* Живое превью карточки */}
              <div
                className="overflow-hidden rounded-2xl border border-lit-line bg-lit-ink/50"
                style={{ borderColor: `${accentColor}40` }}
              >
                <div className="relative flex aspect-4/5 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/3"
                    style={{
                      background: `radial-gradient(ellipse at 50% 100%, ${accentColor}44 0%, transparent 70%)`,
                    }}
                  />
                  {image ? (
                    <CanImage
                      src={image}
                      alt="Превью загруженной банки"
                      fill
                      sizes="260px"
                      className="object-contain p-5"
                    />
                  ) : (
                    <span className="px-6 text-center text-xs text-lit-steel">
                      Здесь появится превью банки
                    </span>
                  )}
                </div>
                <div className="border-t border-lit-line p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-lit-white">
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{
                        backgroundColor: accentColor,
                        boxShadow: `0 0 10px ${accentColor}`,
                      }}
                    />
                    {name || "Название вкуса"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 border-t border-lit-line p-6 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={closeAndReset}
              className="rounded-full px-6 text-lit-steel hover:text-lit-white"
            >
              Отмена
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="rounded-full bg-lit-mint px-8 font-semibold text-lit-ink hover:bg-lit-mint-deep hover:shadow-[0_0_30px_rgba(15,233,192,.35)]"
            >
              {isSubmitting && <Loader2 className="mr-1 size-4 animate-spin" />}
              Сохранить вкус
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ поля -- */

function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Label
        htmlFor={htmlFor}
        className="mb-2 block text-sm font-medium text-lit-white"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-lit-mint" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-lit-steel">{hint}</p>
      ) : null}
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
        active
          ? "bg-lit-mint text-lit-ink"
          : "text-lit-steel hover:text-lit-white",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/* ---------------------------------------------------------------- утилиты -- */

/**
 * Уменьшает изображение до MAX_IMAGE_SIDE по большей стороне и отдаёт data URL.
 * Без этого пара загруженных фото переполняет квоту localStorage (~5 МБ).
 */
function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Не удалось декодировать картинку"));
      img.onload = () => {
        const scale = Math.min(
          1,
          MAX_IMAGE_SIDE / Math.max(img.width, img.height),
        );
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas недоступен"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // PNG сохраняет прозрачность — она важна для банок.
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
