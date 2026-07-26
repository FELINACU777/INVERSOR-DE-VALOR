import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getMarketSnapshot } from "@/lib/api";
import { evaluateMarket, overallDiagnosis } from "@/lib/evaluator";
import { IndicatorCard } from "@/components/radar/indicator-card";
import { MarketConclusions } from "@/components/radar/market-conclusions";
import { NewsFeed } from "@/components/radar/news-feed";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";

// Umbrales exactos usados por el motor de lógica (src/lib/evaluator.ts).
// Mantener esta tabla sincronizada a mano si alguna regla cambia ahí: es
// contenido editorial (para que el lector entienda el criterio), no se lee
// del código en tiempo de ejecución.
const LEVEL_RULES = [
  { indicator: "VIX", glossary: "VIX", positive: "< 15", neutral: "15 – 25", negative: "> 25 (pánico > 35)" },
  { indicator: "Riesgo país", glossary: "Riesgo país", positive: "< 800 pb", neutral: "800 – 1.500 pb", negative: "> 1.500 pb" },
  { indicator: "Brecha cambiaria", glossary: "Brecha CCL/MEP", positive: "< 10 %", neutral: "10 % – 30 %", negative: "> 30 %" },
  { indicator: "Tasa 10 años (US10Y)", glossary: null, positive: "< 3,5 %", neutral: "3,5 % – 4,75 %", negative: "> 4,75 %" },
  { indicator: "Petróleo (Brent)", glossary: null, positive: "< US$ 70", neutral: "US$ 70 – 95", negative: "> US$ 95" },
] as const;

const CHANGE_RULES = [
  { indicator: "S&P 500", positive: "sube > 1 %", neutral: "entre −1 % y 1 %", negative: "cae > 1 %" },
  { indicator: "NASDAQ", positive: "sube > 1,5 %", neutral: "entre −1,5 % y 1,5 %", negative: "cae > 1,5 %" },
  { indicator: "Bonos largos (TLT, 20+ años)", positive: "sube > 0,7 %", neutral: "entre −0,7 % y 0,7 %", negative: "cae > 0,7 %" },
  { indicator: "BTC", positive: "sube > 3 %", neutral: "entre −3 % y 3 %", negative: "cae > 3 %" },
] as const;

// Matiz de la regla de bonos largos (TLT): se muestra colapsado, detrás del
// ícono (i) de esa tarjeta, en vez de ocupar espacio fijo en la página.
const BONDS_NOTE =
  "La regla de arriba asume que tasas más bajas (bonos en alza) son un viento de cola para las valuaciones de acciones — la lectura más citada en libros de texto, y la misma lógica que usa la tasa a 10 años. Pero esa correlación no es fija: cuando las tasas suben porque la economía está fuerte y hay temor a que la Fed frene (o bajan por miedo a una recesión), bonos y acciones pueden moverse en la misma dirección en vez de en espejo — fue el caso dominante en 2022. Conviene leer esta señal junto al VIX y al S&P 500, no de forma aislada.";

export const metadata: Metadata = {
  title: "Radar de mercado",
  description:
    "¿Sin tiempo para seguir el mercado? En minutos sabés qué está pasando: indicadores globales y argentinos con conclusiones automáticas, sin jerga.",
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

  // Cada tarjeta muestra su propia lectura, si el motor generó una para ese
  // indicador. La conclusión de "brecha" no tiene un indicador propio (sale
  // de cruzar CCL y oficial), así que se la asignamos a la tarjeta de CCL
  // -su sublabel ya habla de "brecha vs. oficial"-; el dólar MEP y el MERVAL
  // quedan sin lectura porque el motor no tiene una regla para ellos todavía.
  const conclusionByIndicator = new Map(conclusions.map((c) => [c.indicatorId, c]));
  const brecha = conclusionByIndicator.get("brecha");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Radar de mercado"
        title="El pulso macro, de un vistazo"
        description="¿Sin tiempo para seguir el mercado? Con un vistazo rápido te enterás de qué está pasando en pocos minutos. Indicadores globales y argentinos actualizados en vivo — y si algún número no te cierra, nuestro motor de lógica lo traduce en una conclusión que cualquiera entiende."
      />

      {/* ── Indicadores + lectura automática, integrados en cada tarjeta ── */}
      <section className="mt-10" aria-label="Indicadores de mercado">
        <h2 className="mb-4 font-serif text-[22px] font-medium tracking-tight">
          Indicadores en vivo
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {snapshot.indicators.map((indicator) => (
            <IndicatorCard
              key={indicator.id}
              indicator={indicator}
              conclusion={
                indicator.id === "ccl"
                  ? brecha
                  : conclusionByIndicator.get(indicator.id)
              }
              note={indicator.id === "us20y" ? BONDS_NOTE : undefined}
            />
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

        <div className="mt-6">
          <MarketConclusions overall={overall} />
        </div>
      </section>

      {/* ── Metodología: cómo se generan las conclusiones ──────────────── */}
      <Reveal className="mt-14 border-t border-border pt-12" as="section" aria-label="Cómo funciona el radar">
        <h2 className="mb-1 font-serif text-[22px] font-medium tracking-tight">
          Cómo funciona el radar
        </h2>
        <p className="mb-5 max-w-2xl text-sm text-muted">
          Las conclusiones de arriba no las escribe una persona ni una IA:
          las genera un motor de reglas explícitas sobre datos públicos.
          Mismo dato de entrada, misma conclusión, siempre — así podés
          verificar el criterio en vez de confiar a ciegas en un semáforo.
        </p>

        <div className="space-y-5 text-[15px] leading-relaxed text-muted">
          <p>
            Los indicadores se recalculan como máximo cada 5 minutos; cada
            fuente actualiza al ritmo que le es propio (se indica en cada
            tarjeta). Cuando una fuente no responde, mostramos el último
            dato disponible marcado como{" "}
            <span className="rounded bg-warning-dim px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warning">
              ref
            </span>{" "}
            en vez de ocultarlo u ofrecer un número inventado.
          </p>

          <div>
            <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-faint">
              Umbrales por nivel
            </h3>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-raised text-left text-[11px] uppercase tracking-wide text-faint">
                    <th className="w-2/5 px-4 py-2.5 font-medium">Indicador</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-positive">Positivo</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-warning">Alerta</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-negative">Negativo</th>
                  </tr>
                </thead>
                <tbody>
                  {LEVEL_RULES.map((r) => (
                    <tr key={r.indicator} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 align-top font-medium text-foreground">
                        {r.glossary ? (
                          <Link href="/glosario" className="hover:text-brand">
                            {r.indicator}
                          </Link>
                        ) : (
                          r.indicator
                        )}
                      </td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-positive">{r.positive}</td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-warning">{r.neutral}</td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-negative">{r.negative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-faint">
              Umbrales por variación en el día
            </h3>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-raised text-left text-[11px] uppercase tracking-wide text-faint">
                    <th className="w-2/5 px-4 py-2.5 font-medium">Indicador</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-positive">Positivo</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-warning">Alerta</th>
                    <th className="w-1/5 px-4 py-2.5 font-medium text-negative">Negativo</th>
                  </tr>
                </thead>
                <tbody>
                  {CHANGE_RULES.map((r) => (
                    <tr key={r.indicator} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 align-top font-medium text-foreground">{r.indicator}</td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-positive">{r.positive}</td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-warning">{r.neutral}</td>
                      <td className="px-4 py-3 align-top font-mono text-xs text-negative">{r.negative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p>
            El <strong className="text-foreground">diagnóstico general</strong>{" "}
            pondera el conjunto: si el 40 % o más de las señales están en
            rojo, el clima se marca como adverso; si al menos la mitad están
            en verde, como constructivo; el resto de los casos queda como
            mixto.
          </p>

          <p>
            Estas reglas son un punto de partida para leer el clima de
            mercado, no una señal de compra o venta. ¿Un término no te
            resulta familiar? Están explicados en el{" "}
            <Link href="/glosario" className="font-medium text-brand hover:text-brand-hover">
              Glosario financiero
            </Link>
            .
          </p>
        </div>
      </Reveal>

      {/* ── Feed de noticias (inmediatamente debajo del radar) ─────────── */}
      <Reveal className="mt-14 scroll-mt-20 border-t border-border pt-12" id="noticias" as="section" aria-label="Noticias financieras">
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
