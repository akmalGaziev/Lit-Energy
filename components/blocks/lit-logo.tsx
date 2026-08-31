import { cn } from "@/lib/utils";

/** Фирменная молния. Наследует currentColor, чтобы жить в любом контексте. */
export function LitBolt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6", className)}
    >
      <path d="M56 0 L12 54 H42 L30 100 L90 40 H56 L86 0 Z" />
    </svg>
  );
}

/**
 * Логотип: молния + вордмарк.
 * `compact` прячет вордмарк — используется в уплотнённой шапке на мобильных.
 */
export function LitLogo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-lit-mint/12 ring-1 ring-lit-mint/30">
        <LitBolt className="size-5 text-lit-mint" />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-xl bg-lit-mint/20 blur-lg"
        />
      </span>
      {!compact && (
        <span className="font-heading text-xl leading-none tracking-tight text-lit-white uppercase">
          Lit
          <span className="text-lit-mint">.</span>
          Energy
        </span>
      )}
    </span>
  );
}

/** Диагональный разделитель секций из логотипа. */
export function BoltDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative flex items-center justify-center", className)}
    >
      <span className="lit-bolt-divider w-full" />
      <span className="absolute flex items-center justify-center bg-lit-ink px-4">
        <LitBolt className="size-4 text-lit-mint/70" />
      </span>
    </div>
  );
}
