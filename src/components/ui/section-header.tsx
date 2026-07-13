import { cn } from "@/lib/utils";

/** Encabezado editorial de sección: kicker + título + descripción. */
export function SectionHeader({
  kicker,
  title,
  description,
  className,
}: {
  kicker?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {kicker && (
        <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-brand">
          {kicker}
        </p>
      )}
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      {description && (
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p>
      )}
    </div>
  );
}
