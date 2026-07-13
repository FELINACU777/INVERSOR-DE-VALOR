import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  FileSearch,
  Newspaper,
  Radar,
} from "lucide-react";
import { Disclaimer } from "@/components/ui/disclaimer";

const SECTIONS = [
  {
    href: "/analisis",
    icon: FileSearch,
    title: "Análisis fundamentales",
    description:
      "Reportes de empresas con múltiplos (PER, EV/EBITDA, ROE) y conclusiones claras, sin jerga innecesaria.",
  },
  {
    href: "/radar",
    icon: Radar,
    title: "Radar de mercado",
    description:
      "VIX, S&P 500, tasas, BTC, riesgo país y brecha cambiaria — con conclusiones automáticas generadas por nuestro motor de lógica.",
  },
  {
    href: "/calculadora",
    icon: Calculator,
    title: "Interés compuesto",
    description:
      "Simulá la evolución de tu capital con aportes semanales y visualizá el poder del interés compuesto.",
  },
  {
    href: "/glosario",
    icon: BookOpen,
    title: "Glosario financiero",
    description:
      "Beta, drawdown, FCF yield, brecha CCL/MEP… términos complejos explicados en lenguaje sencillo.",
  },
  {
    href: "/radar#noticias",
    icon: Newspaper,
    title: "Noticias financieras",
    description:
      "Los titulares de las principales fuentes financieras del mundo, unificados en un solo feed escaneable.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="border-b border-border py-16 sm:py-24">
        <p className="mb-4 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
          <BarChart3 className="h-4 w-4" aria-hidden />
          Análisis institucionales, simplificados
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          La profundidad de un reporte institucional,{" "}
          <span className="text-brand">en el tiempo de un café.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          inversiondevalor traduce el análisis fundamental y el pulso macro a un
          lenguaje claro, para inversores novatos e intermedios que no tienen
          horas para leer reportes de 80 páginas.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/registro"
            className="inline-flex items-center gap-2 rounded bg-brand px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Crear mi usuario gratis
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/radar"
            className="inline-flex items-center gap-2 rounded border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-raised"
          >
            Ver el radar de mercado
          </Link>
        </div>
      </section>

      {/* ── Disclaimer prominente y obligatorio ───────────────────────── */}
      <section className="py-8">
        <Disclaimer />
      </section>

      {/* ── Tarjetas de navegación ─────────────────────────────────────── */}
      <section className="pb-16">
        <h2 className="mb-6 text-xl font-semibold tracking-tight">
          Explorá la plataforma
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand/50 hover:bg-surface-raised"
            >
              <section.icon className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-3 font-medium tracking-tight group-hover:text-brand">
                {section.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {section.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-faint transition-colors group-hover:text-brand">
                Ir a la sección
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}

          {/* CTA final dentro de la grilla */}
          <div className="flex flex-col justify-between rounded-lg border border-brand/40 bg-brand-dim/20 p-5">
            <div>
              <h3 className="font-medium tracking-tight text-brand">
                Empezá hoy
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Creá tu usuario para guardar tus análisis favoritos y recibir
                los nuevos reportes.
              </p>
            </div>
            <Link
              href="/registro"
              className="mt-4 inline-flex w-fit items-center gap-2 rounded bg-brand px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Crear cuenta
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
