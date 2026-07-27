"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineEvent {
  year: string;
  title: string;
  description: string;
}

/**
 * Línea de tiempo interactiva: muestra un evento a la vez (en vez de un
 * bloque largo de texto) con marcadores clickeables y botones
 * Anterior/Siguiente. Client Component por el estado del paso activo.
 *
 * La animación de entrada del texto reutiliza la clase `.fade-up` que ya
 * usa el hero de la home (definida en globals.css): al cambiar `step`, el
 * cambio de `key` en el contenedor de contenido fuerza el remount y
 * re-dispara la animación, sin necesitar una librería de transiciones.
 */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  const [step, setStep] = useState(0);
  const event = events[step];
  const isFirst = step === 0;
  const isLast = step === events.length - 1;
  const progressPct = (step / Math.max(1, events.length - 1)) * 100;

  return (
    <div>
      {/* ── Barra de progreso con marcadores clickeables ────────────────── */}
      <div className="relative flex items-center justify-between px-1">
        <div
          className="absolute left-1 right-1 top-[5px] h-px bg-border"
          aria-hidden
        />
        <div
          className="absolute left-1 top-[5px] h-px bg-brand transition-[width] duration-300 ease-out"
          style={{ width: `calc(${progressPct}% - ${progressPct > 0 ? "8px" : "0px"})` }}
          aria-hidden
        />
        {events.map((e, i) => (
          <button
            key={e.year}
            type="button"
            onClick={() => setStep(i)}
            aria-label={`Ir a ${e.year}: ${e.title}`}
            aria-current={i === step}
            className="group relative z-10 flex flex-col items-center gap-2"
          >
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full border-2 bg-surface transition-colors",
                i <= step ? "border-brand" : "border-border-strong group-hover:border-faint",
                i === step && "bg-brand"
              )}
            />
            <span
              className={cn(
                "hidden font-mono text-[10px] uppercase tracking-wider transition-colors sm:block",
                i === step ? "font-semibold text-brand" : "text-faint group-hover:text-muted"
              )}
            >
              {e.year}
            </span>
          </button>
        ))}
      </div>

      {/* ── Contenido del paso activo ────────────────────────────────────── */}
      <div
        key={step}
        className="fade-up mt-8 min-h-[150px] rounded-lg border border-border bg-surface p-6"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand sm:hidden">
          {event.year}
        </p>
        <h3 className="mt-1 font-serif text-lg font-medium tracking-tight sm:mt-0">
          {event.title}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{event.description}</p>
      </div>

      {/* ── Navegación ───────────────────────────────────────────────────── */}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={isFirst}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-border px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Anterior
        </button>
        <span className="font-mono text-xs text-faint">
          {step + 1} / {events.length}
        </span>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(events.length - 1, s + 1))}
          disabled={isLast}
          className="inline-flex items-center gap-1.5 rounded-[3px] bg-ink px-3.5 py-2 text-sm font-semibold text-background transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-40"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
