import Link from "next/link";
import { Disclaimer } from "@/components/ui/disclaimer";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-footer-bg">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Disclaimer />

        <div className="mt-8 grid gap-8 sm:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="font-serif text-base font-semibold tracking-tight">
              inversion<span className="text-brand">de</span>valor
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Análisis institucionales simplificados para quienes no tienen
              tiempo de leer reportes de 80 páginas.
            </p>
          </div>
          <nav aria-label="Secciones">
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">
              Plataforma
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link className="hover:text-foreground" href="/analisis">Análisis fundamentales</Link></li>
              <li><Link className="hover:text-foreground" href="/analisis/metodologia">Cómo leer un informe</Link></li>
              <li><Link className="hover:text-foreground" href="/radar">Radar de mercado</Link></li>
              <li><Link className="hover:text-foreground" href="/calculadoras">Calculadoras</Link></li>
              <li><Link className="hover:text-foreground" href="/glosario">Glosario financiero</Link></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">
              Fuentes de datos
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Cotizaciones: Yahoo Finance · Dólares financieros: DolarApi ·
              Riesgo país: ArgentinaDatos. Los datos pueden presentar demoras.
            </p>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 font-mono text-xs text-faint">
          © {new Date().getFullYear()} inversiondevalor — contenido educativo, no
          asesoramiento financiero.
        </p>
      </div>
    </footer>
  );
}
