import { fmtPct } from "@/lib/utils";
import type { MarketIndicator } from "@/lib/types";

/*
 * Cinta de cotizaciones (ticker tape) debajo del navbar.
 * Componente puramente presentacional (sin "use client"): recibe los
 * indicadores ya resueltos por el Server Component raíz (RootLayout) y solo
 * arma el marquee. El loop es 100% CSS (@keyframes ticker en globals.css),
 * sin JS ni reflow — por eso no necesita ser un Client Component.
 */

/** IDs a mostrar, en el orden del mockup. Si un indicador no está
 * disponible (ej. MEP sin % por falta de cotización previa) se omite el
 * signo/flecha en vez de inventar un dato. */
const TICKER_IDS = ["spx", "merval", "mep", "riesgo-pais", "btc", "vix"];

// Colores afinados para legibilidad sobre la cinta oscura (--ink): no se
// reutilizan en otro lugar del sitio, por eso van fijos acá y no como token.
const ON_DARK_BASE = "text-[#c9d6d3]";
const ON_DARK_UP = "text-[#5fd6a8]";
const ON_DARK_DOWN = "text-[#e6968a]";

function TickerItems({ items }: { items: MarketIndicator[] }) {
  return (
    <>
      {items.map((ind) => {
        const pct = ind.changePct;
        const hasPct = pct !== undefined && Number.isFinite(pct);
        const up = hasPct && pct! > 0.02;
        const down = hasPct && pct! < -0.02;
        return (
          <span key={ind.id} className={ON_DARK_BASE}>
            {ind.label}{" "}
            {hasPct ? (
              <span className={up ? ON_DARK_UP : down ? ON_DARK_DOWN : ON_DARK_BASE}>
                {up ? "▲" : down ? "▼" : "—"} {fmtPct(Math.abs(pct!), 2)}
              </span>
            ) : (
              <span className={ON_DARK_BASE}>—</span>
            )}
          </span>
        );
      })}
    </>
  );
}

export function TickerTape({ indicators }: { indicators: MarketIndicator[] }) {
  const byId = new Map(indicators.map((i) => [i.id, i]));
  const items = TICKER_IDS.map((id) => byId.get(id)).filter(
    (i): i is MarketIndicator => Boolean(i)
  );

  if (items.length === 0) return null;

  return (
    <div className="overflow-hidden whitespace-nowrap border-b border-border bg-ink py-2.5">
      <div className="ticker-track inline-flex gap-14 pl-8 font-mono text-xs">
        {/* Se duplica el contenido: el loop translateX(-50%) queda perfectamente
            continuo porque las dos mitades son idénticas. */}
        <TickerItems items={items} />
        <TickerItems items={items} />
      </div>
    </div>
  );
}
