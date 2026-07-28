import { Sparkles } from "lucide-react";

/**
 * Ocupa un slot de la grilla de "Informes destacados" cuando todavía no hay
 * 3 reportes reales cargados. A propósito NO tiene precio ni botón de
 * compra: mostrar un precio o CTA falsos sería engañoso en un sitio
 * financiero, así que se marca como "próximamente", sin simular un
 * producto real.
 */
export function ComingSoonCard() {
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface/50 p-6 text-center">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f3ece0] text-brand">
        <Sparkles className="h-4 w-4" aria-hidden />
      </div>
      <h3 className="mt-4 font-serif text-[16px] font-semibold tracking-tight text-foreground/80">
        Nuevo análisis en camino
      </h3>
      <p className="mt-2 max-w-[220px] text-sm leading-relaxed text-muted">
        Estamos preparando el próximo informe. Volvé pronto o mirá el catálogo completo.
      </p>
    </div>
  );
}
