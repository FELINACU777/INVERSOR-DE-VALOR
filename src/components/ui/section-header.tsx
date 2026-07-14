import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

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
    <Reveal className={cn("max-w-2xl", className)}>
      {kicker && (
        <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-brand">
          {kicker}
        </p>
      )}
      <h1 className="font-serif text-[28px] font-medium leading-[1.15] tracking-tight sm:text-[34px]">
        {title}
      </h1>
      {description && (
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p>
      )}
    </Reveal>
  );
}
