import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Sparkline } from "@/components/ui/sparkline";
import { Reveal } from "@/components/ui/reveal";
import { TiltCard } from "@/components/ui/tilt-card";
import { Parallax } from "@/components/ui/parallax";
import { ScrollProgressBar } from "@/components/ui/scroll-progress-bar";
import { FloatingCtaBar } from "@/components/ui/floating-cta-bar";
import { SectionDivider } from "@/components/ui/section-divider";
import { FeaturedReportCard } from "@/components/analisis/featured-report-card";
import { ComingSoonCard } from "@/components/analisis/coming-soon-card";
import { HowItWorks } from "@/components/home/how-it-works";
import { AccountCta } from "@/components/home/account-cta";
import { Testimonials } from "@/components/reviews/testimonials";
import { getMarketSnapshot, fetchSpxSparkline } from "@/lib/api";
import { getReports } from "@/lib/reports";
import { getPublishedReviews } from "@/lib/reviews";
import { fmt, fmtPct } from "@/lib/utils";

export default async function HomePage() {
  // Mismos datos que consume /radar (caché ISR de 5 min, Next dedupea el
  // fetch): se reutilizan acá para la tarjeta oscura del hero.
  const [snapshot, sparkline, reports, reviews] = await Promise.all([
    getMarketSnapshot(),
    fetchSpxSparkline(),
    getReports(),
    getPublishedReviews(),
  ]);
  const byId = (id: string) => snapshot.indicators.find((i) => i.id === id);
  const spx = byId("spx");
  const mep = byId("mep");
  const riesgoPais = byId("riesgo-pais");
  const btc = byId("btc");
  // getReports() ya viene ordenado por published_at desc: los primeros 3 son
  // los últimos publicados. Si Supabase no está configurado o no hay
  // reportes todavía, reports viene vacío y la sección de abajo no se
  // renderiza (misma degradación graceful que el resto de la home). Si hay
  // menos de 3, los slots restantes se completan con un placeholder "en
  // camino" (ver ComingSoonCard) en vez de dejar la grilla desbalanceada.
  const featuredReports = reports.slice(0, 3);
  const emptySlots = Math.max(0, 3 - featuredReports.length);

  return (
    <>
      <ScrollProgressBar />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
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
                href="/analisis"
                className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-[26px] py-3.5 text-[15px] font-semibold text-background transition-all hover:-translate-y-px hover:bg-brand"
              >
                Ver informes disponibles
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

          {/* Tarjeta oscura del hero: snapshot en vivo del S&P 500. Tres
              capas, cada una con su propio transform para que no se pisen
              entre sí: fade-up (entrada al cargar) → Parallax (se atrasa
              sutilmente al hacer scroll) → TiltCard (tilt al mouse). */}
          <div className="fade-up fade-up-3">
            <Parallax speed={0.15} maxOffset={50}>
              <TiltCard className="rounded-lg bg-ink p-7">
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
              </TiltCard>
            </Parallax>
          </div>
        </section>

        {/* ── Disclaimer prominente y obligatorio ─────────────────────── */}
        <section className="py-6">
          <Disclaimer className="fade-up fade-up-1" />
        </section>

        {featuredReports.length > 0 && (
          <>
            <SectionDivider />

            {/* ── Análisis destacados: promociona hasta 3 reportes ────────
                cargados en /analisis (gratis o pagos). Tarjetas con foco en
                compra directa: precio, veredicto y CTA, no solo un link a la
                ficha completa. Si hay menos de 3 reportes reales, se
                completa con ComingSoonCard en vez de una grilla incompleta. */}
            <Reveal as="section" className="py-16">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
                    Informes destacados
                  </p>
                  <h2 className="mt-1.5 font-serif text-[26px] font-medium tracking-tight">
                    Elegí tu próximo análisis
                  </h2>
                </div>
                <Link
                  href="/analisis"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
                >
                  Ver catálogo completo
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featuredReports.map((report) => (
                  <FeaturedReportCard key={report.id} report={report} />
                ))}
                {Array.from({ length: emptySlots }).map((_, i) => (
                  <ComingSoonCard key={`empty-${i}`} />
                ))}
              </div>
            </Reveal>
          </>
        )}

        <SectionDivider />

        {/* ── Cómo funciona ────────────────────────────────────────────── */}
        <HowItWorks />

        <SectionDivider />

        {/* ── Invitación a crear cuenta ────────────────────────────────── */}
        <AccountCta />

        <SectionDivider />

        {/* ── Testimonios de inversores ────────────────────────────────── */}
        <Testimonials reviews={reviews} />
      </div>

      <FloatingCtaBar />
    </>
  );
}
