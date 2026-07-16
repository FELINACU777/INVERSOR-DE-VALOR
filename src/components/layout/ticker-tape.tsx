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

/**
 * Cuántas veces se repite la lista de 6 indicadores dentro de CADA una de
 * las dos copias del track. Con una sola vuelta, el contenido real mide
 * bastante menos que el ancho de una pantalla ancha (~1100px vs. 1440-2560px
 * de un monitor típico): cuando la copia 1 terminaba de salir por la
 * izquierda, la copia 2 todavía no alcanzaba a cubrir el viewport, y ese
 * tramo en blanco antes de que reapareciera era el "tirón" al reiniciar.
 * Repetir el set varias veces (algo normal en un ticker real: los mismos
 * símbolos vuelven a pasar) asegura que cada copia sea más ancha que
 * cualquier pantalla realista, sin depender de medir nada en JS.
 */
const REPEAT = 4;

// Colores afinados para legibilidad sobre la cinta oscura (--ink): no se
// reutilizan en otro lugar del sitio, por eso van fijos acá y no como token.
const ON_DARK_BASE = "text-[#c9d6d3]";
const ON_DARK_UP = "text-[#5fd6a8]";
const ON_DARK_DOWN = "text-[#e6968a]";

function TickerItems({ items }: { items: MarketIndicator[] }) {
  return (
    <>
      {Array.from({ length: REPEAT }).map((_, rep) =>
        items.map((ind) => {
          const pct = ind.changePct;
          const hasPct = pct !== undefined && Number.isFinite(pct);
          const up = hasPct && pct! > 0.02;
          const down = hasPct && pct! < -0.02;
          return (
            // mr-14 en vez de "gap" en el contenedor: cada item (incluido el
            // último de cada copia) carga su propio espacio de separación, así
            // las dos mitades duplicadas miden exactamente lo mismo de punta a
            // punta. Si el espaciado viniera del "gap" del flex container, el
            // hueco "de unión" entre la copia 1 y la copia 2 no se contaba
            // igual que los huecos internos, y translateX(-50%) caía unos
            // píxeles desalineado.
            <span key={`${rep}-${ind.id}`} className={`${ON_DARK_BASE} mr-14`}>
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
        })
      )}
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
    // El pl-8 vive acá (contenedor estático, no el que anima) a propósito:
    // si estuviera en .ticker-track, sumaría un espacio único que no se
    // repite en la segunda copia y rompería la misma simetría que arregla
    // el mr-14 de arriba.
    <div className="overflow-hidden whitespace-nowrap border-b border-border bg-ink py-2.5 pl-8">
      <div className="ticker-track inline-flex font-mono text-xs">
        {/* Se duplica el contenido (cada copia ya repetida REPEAT veces, ver
            arriba): como las dos mitades miden exactamente lo mismo (mr-14)
            y cada una es más ancha que la pantalla, translateX(-50%) las
            empalma sin salto y sin tramos en blanco — al llegar al final
            del segundo tramo, lo que se ve es indistinguible del inicio
            del primero. */}
        <TickerItems items={items} />
        <TickerItems items={items} />
      </div>
    </div>
  );
}
