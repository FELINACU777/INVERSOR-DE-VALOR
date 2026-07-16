import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  FileSearch,
  Newspaper,
  Radar,
} from "lucide-react";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Sparkline } from "@/components/ui/sparkline";
import { Reveal } from "@/components/ui/reveal";
import { FeaturedReportCard } from "@/components/analisis/featured-report-card";
import { getMarketSnapshot, fetchSpxSparkline } from "@/lib/api";
import { getReports } from "@/lib/reports";
import { fmt, fmtPct } from "@/lib/utils";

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

export default async function HomePage() {
  // Mismos datos que consume /radar (caché ISR de 5 min, Next dedupea el
  // fetch): se reutilizan acá para la tarjeta oscura del hero.
  const [snapshot, sparkline, reports] = await Promise.all([
    getMarketSnapshot(),
    fetchSpxSparkline(),
    getReports(),
  ]);
  const byId = (id: string) => snapshot.indicators.find((i) => i.id === id);
  const spx = byId("spx");
  const mep = byId("mep");
  const riesgoPais = byId("riesgo-pais");
  const btc = byId("btc");
  // getReports() ya viene ordenado por published_at desc: los primeros 2 son
  // los últimos publicados. Si Supabase no está configurado o no hay
  // reportes todavía, reports viene vacío y la sección de abajo no se
  // renderiza (misma degradación graceful que el resto de la home).
  const featuredReports = reports.slice(0, 2);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="fade-up fade-up-1 mb-5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Análisis institucionales, simplificados
          </p>
          <h1 className="fade-up fade-up-2 font-serif text-[34px] font-medium leading-[1.12] tracking-tight sm:text-[48px]">
            La profundidad de un reporte institucional,{" "}
            {/* Teal editorial puntual — guiño al FT, distinto del terracota
                de marca. Uso único y deliberado, por eso va fijo y no como
                token reutilizable. */}
            <em className="italic text-[#0d7d74]">
              en el tiempo de un café.
            </em>
          </h1>
          <p className="fade-up fade-up-3 mt-[22px] max-w-[480px] text-[17.5px] leading-relaxed text-muted">
            Traducimos el análisis fundamental y el pulso macro a un lenguaje
            claro, para inversores novatos e intermedios que no tienen horas
            para leer reportes de 80 páginas.
          </p>
          <div className="fade-up fade-up-4 mt-[30px] flex flex-wrap items-center gap-3.5">
            <Link
              href="/registro"
              className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-[26px] py-3.5 text-[15px] font-semibold text-background transition-all hover:-translate-y-px hover:bg-brand"
            >
              Crear mi usuario gratis
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/radar"
              className="inline-flex items-center gap-2 rounded-[3px] border border-border-strong px-[26px] py-3.5 text-[15px] font-semibold text-foreground transition-colors hover:border-brand"
            >
              Ver el radar de mercado
            </Link>
          </div>
        </div>

        {/* Tarjeta oscura del hero: snapshot en vivo del S&P 500 */}
        <div className="fade-up fade-up-3 rounded-lg bg-ink p-7">
          <p className="m-0 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8fa39c]">
            S&amp;P 500
          </p>
          <p className="mt-1 font-serif text-[28px] text-background">
            {spx ? fmt(spx.value, 2) : "—"}{" "}
            {spx?.changePct !== undefined && (
              <span
                className={
                  "font-sans text-sm font-semibold " +
                  (spx.changePct >= 0 ? "text-[#5fd6a8]" : "text-[#e6968a]")
                }
              >
                {spx.changePct >= 0 ? "▲" : "▼"} {fmtPct(Math.abs(spx.changePct), 2)}
              </span>
            )}
          </p>
          <Sparkline data={sparkline} height={90} className="h-[90px] w-full" />
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 font-mono text-xs text-[#8fa39c]">
            <span>
              MEP{" "}
              {mep?.changePct !== undefined ? (
                <span className={mep.changePct >= 0 ? "text-[#e6968a]" : "text-[#5fd6a8]"}>
                  {mep.changePct >= 0 ? "▲" : "▼"}{fmtPct(Math.abs(mep.changePct), 1)}
                </span>
              ) : (
                "—"
              )}
            </span>
            <span>
              RIESGO PAÍS{" "}
              {riesgoPais?.changePct !== undefined ? (
                <span className={riesgoPais.changePct <= 0 ? "text-[#5fd6a8]" : "text-[#e6968a]"}>
                  {riesgoPais.changePct <= 0 ? "▼" : "▲"}{fmtPct(Math.abs(riesgoPais.changePct), 1)}
                </span>
              ) : (
                "—"
              )}
            </span>
            <span>
              BTC{" "}
              {btc?.changePct !== undefined ? (
                <span className={btc.changePct >= 0 ? "text-[#5fd6a8]" : "text-[#e6968a]"}>
                  {btc.changePct >= 0 ? "▲" : "▼"}{fmtPct(Math.abs(btc.changePct), 1)}
                </span>
              ) : (
                "—"
              )}
            </span>
          </div>
        </div>
      </section>

      {/* ── Disclaimer prominente y obligatorio ───────────────────────── */}
      <section className="py-6">
        <Disclaimer className="fade-up fade-up-1" />
      </section>

      {/* ── Análisis destacados: promociona los 2 últimos reportes ──────
          cargados en /analisis (gratis o pagos). Tarjetas más grandes y
          llamativas que ReportCard a propósito: acá el objetivo es que se
          note que hay contenido nuevo, no solo listarlo. */}
      {featuredReports.length > 0 && (
        <Reveal as="section" className="pb-4 pt-2">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
                Análisis fundamentales
              </p>
              <h2 className="mt-1.5 font-serif text-[26px] font-medium tracking-tight">
                Recién publicado
              </h2>
            </div>
            <Link
              href="/analisis"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
            >
              Ver todos los análisis
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {featuredReports.map((report) => (
              <FeaturedReportCard key={report.id} report={report} />
            ))}
          </div>
        </Reveal>
      )}

      {/* ── Tarjetas de navegación ─────────────────────────────────────── */}
      <Reveal as="section" className="pb-16 pt-6">
        <h2 className="mb-7 font-serif text-[26px] font-medium tracking-tight">
          Explorá la plataforma
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group block rounded-lg border border-border bg-surface p-6 transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_8px_20px_rgba(24,28,31,0.08)]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f3ece0] text-brand">
                <section.icon className="h-4.5 w-4.5" aria-hidden />
              </div>
              <h3 className="mt-4 font-serif text-[17px] font-semibold tracking-tight">
                {section.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5a6168]">
                {section.description}
              </p>
              <span className="mt-3.5 inline-flex items-center gap-1 text-[13px] font-semibold text-brand">
                Ir a la sección
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}

          {/* CTA final dentro de la grilla */}
          <div className="flex flex-col justify-between rounded-lg bg-ink p-6">
            <div>
              <h3 className="font-serif text-[17px] font-semibold tracking-tight text-background">
                Empezá hoy
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#aab2ac]">
                Creá tu usuario para guardar tus análisis favoritos y recibir
                los nuevos reportes.
              </p>
            </div>
            <Link
              href="/registro"
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-[3px] bg-brand px-[18px] py-2.5 text-[13.5px] font-semibold text-background transition-colors hover:bg-brand-hover"
            >
              Crear cuenta
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
