import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Disclaimer legal obligatorio. Se muestra de forma prominente en la home
 * y en el footer de todas las páginas.
 */
export function Disclaimer({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-3 rounded-md border border-warning/40 bg-warning-dim/60 px-4 py-3",
        className
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
      <p className="text-sm leading-relaxed text-foreground/90">
        <strong className="font-semibold text-warning">Aviso legal:</strong>{" "}
        Ninguno de los análisis o datos presentados en esta web constituye una
        recomendación de inversión. Todo el contenido tiene fines exclusivamente
        educativos e informativos.
      </p>
    </div>
  );
}
