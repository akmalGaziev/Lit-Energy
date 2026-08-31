import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LitBolt } from "@/components/blocks/lit-logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80svh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <LitBolt className="size-12 text-lit-mint drop-shadow-[0_0_24px_rgba(15,233,192,.6)]" />

      <p className="mt-8 font-heading text-7xl leading-none text-lit-mint">404</p>

      <h1 className="lit-slant mt-4 font-heading text-4xl text-lit-white uppercase sm:text-5xl">
        Страница разрядилась
      </h1>

      <p className="mt-5 max-w-md text-lit-steel">
        Такого адреса на сайте нет. Возможно, ссылка устарела или в ней опечатка.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button
          asChild
          size="lg"
          className="rounded-full bg-lit-mint px-8 py-6 font-semibold text-lit-ink hover:bg-lit-mint-deep"
        >
          <Link href="/">На главную</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="rounded-full border-lit-line-strong bg-transparent px-8 py-6 font-semibold text-lit-white hover:border-lit-mint/50 hover:text-lit-mint"
        >
          <Link href="/flavors">Смотреть вкусы</Link>
        </Button>
      </div>
    </div>
  );
}
