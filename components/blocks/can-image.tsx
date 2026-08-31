import Image, { type ImageProps } from "next/image";

/**
 * Изображение банки.
 *
 * Вкус, добавленный через интерфейс, может нести картинку как data: URL
 * (загруженный файл). Оптимизатор next/image такие источники не обрабатывает,
 * поэтому для них отключаем оптимизацию, а для обычных путей и внешних
 * ссылок оставляем её включённой.
 */
export function CanImage({ src, alt, ...rest }: ImageProps) {
  const isDataUrl = typeof src === "string" && src.startsWith("data:");
  return <Image src={src} alt={alt} unoptimized={isDataUrl} {...rest} />;
}
