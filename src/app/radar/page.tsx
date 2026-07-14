import type { Metadata } from "next";
import { Suspense } from "react";
import { getMarketSnapshot } from "@/lib/api";
import { evaluateMarket, overallDiagnosis } from "@/lib/evaluator";
import { IndicatorCard } from "@/components/radar/indicator-card";
import { MarketConclusions } from "@/components/radar/market-conclusions";
import { NewsFeed } from "@/components/radar/news-feed";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Radar de mercado",
  description:
    "Indicadores macro y micro en tiempo casi real: VIX, S&P 500, tasas, BTC, riesgo país y brecha cambiaria, con conclusiones automáticas.",
};

/** Los datos de mercado se regeneran como máximo cada 5 minutos (ISR). */
export const revalidate = 300;

function NewsFallback() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-36 animate-pulse rounded-lg border border-border bg-surface"
        />
      ))}
    </div>
  );
}

export default async function RadarPage() {
  const snapshot = await getMarketSnapshot();
  const conclusions = evaluateMarket(snapshot);
  const overall = overallDiagnosis(conclusions);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Radar de mercado"
        title="El pulso macro, de un vistazo"
        description="Indicadores globales y argentinos actualizados cada pocos minutos. Debajo, nuestro motor de lógica convierte los números en conclusiones legibles."
      />

      {/* ── Grilla de indicadores ──────────────────────────────────────── */}
      <section className="mt-10" aria-label="Indicadores de mercado">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {snapshot.indicators.map((indicator) => (
            <IndicatorCard key={indicator.id} indicator={indicator} />
          ))}
        </div>
        <p className="mt-3 text-right font-mono text-[11px] text-faint">
          Actualizado:{" "}
          {new Date(snapshot.generatedAt).toLocaleString("es-AR", {
            dateStyle: "short",
            timeStyle: "short",
          })}{" "}
          (ART aprox.)
        </p>
      </section>

      {/* ── Conclusiones del motor de lógica ───────────────────────────── */}
      <Reveal className="mt-12" as="section" aria-label="Conclusiones automáticas">
        <h2 className="mb-4 font-serif text-[22px] font-medium tracking-tight">
          Lectura automática del mercado
        </h2>
        <MarketConclusions conclusions={conclusions} overall={overall} />
      </Reveal>

      {/* ── Feed de noticias (inmediatamente debajo del radar) ─────────── */}
      <Reveal className="mt-14 scroll-mt-20" id="noticias" as="section" aria-label="Noticias financieras">
        <h2 className="mb-1 font-serif text-[22px] font-medium tracking-tight">
          Noticias financieras
        </h2>
        <p className="mb-5 text-sm text-muted">
          Titulares de las principales fuentes del mundo, unificados y ordenados
          por hora de publicación.
        </p>
        <Suspense fallback={<NewsFallback />}>
          <NewsFeed />
        </Suspense>
      </Reveal>
    </div>
  );
}
