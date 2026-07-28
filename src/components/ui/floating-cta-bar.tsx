"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Barra fija de conversión: aparece recién cuando el usuario ya bajó lo
 * suficiente como para haber visto el hero y los informes destacados
 * (scrollY > 700), y se puede cerrar a mano. Solo en la home.
 */
export function FloatingCtaBar() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 700);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dismissed) return null;

  return (
    <div
      className={cn(
        "floating-cta-bar fixed inset-x-0 bottom-0 z-50 border-t border-border-strong bg-surface/95 backdrop-blur-md",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="hidden text-sm font-medium text-foreground sm:block">
          ¿Ya sabés qué informe buscás?
        </p>
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-none">
          <Link
            href="/analisis"
            className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-background transition-colors hover:bg-brand"
          >
            Ver catálogo de análisis
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Cerrar"
            className="shrink-0 rounded p-1.5 text-muted transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
