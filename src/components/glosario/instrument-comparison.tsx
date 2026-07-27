"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type RiskLevel = "Bajo" | "Medio" | "Medio-alto";

interface InstrumentRow {
  name: string;
  plazo: string;
  riesgo: RiskLevel;
  /** Una frase, siempre visible: es el "de un vistazo". */
  resumen: string;
  /** Párrafo completo, oculto detrás de "Ver más" para no duplicar texto en la página. */
  explicacion: ReactNode;
}

/** Mismos tokens semánticos que el resto del sitio para positivo/alerta/negativo. */
const RISK_STYLES: Record<RiskLevel, string> = {
  Bajo: "text-positive",
  Medio: "text-warning",
  "Medio-alto": "text-negative",
};

const INSTRUMENTS: InstrumentRow[] = [
  {
    name: "Caución bursátil",
    plazo: "Muy corto (1 a 120 días)",
    riesgo: "Bajo",
    resumen: "Préstamo de muy corto plazo garantizado por el propio mercado.",
    explicacion: (
      <>
        Un préstamo de muy corto plazo (desde 1 día hasta unos pocos meses)
        que se hace entre inversores dentro del propio mercado, garantizado
        por el mercado mismo. Quien tiene activos en su cuenta comitente los
        pone como garantía para tomar pesos prestados; quien tiene pesos
        disponibles los presta a cambio de una tasa. Es uno de los
        instrumentos más conservadores del mercado local, pensado para
        plazos muy cortos.
      </>
    ),
  },
  {
    name: "Letras (LECAPs)",
    plazo: "Corto (semanas a meses)",
    riesgo: "Bajo",
    resumen: "Deuda del Tesoro en pesos, con tasa fija pactada de antemano.",
    explicacion: (
      <>
        Instrumentos de deuda de corto plazo emitidos por el Tesoro
        argentino en pesos. A cambio de prestarle plata al Estado por un
        plazo determinado (semanas o pocos meses), recibís una tasa fija
        pactada de antemano. Suelen ser la base de estrategias de carry
        trade — podés simular una en nuestra{" "}
        <Link href="/calculadoras" className="font-medium text-brand hover:text-brand-hover">
          calculadora de carry trade
        </Link>
        .
      </>
    ),
  },
  {
    name: "CEDEARs",
    plazo: "Mediano a largo",
    riesgo: "Medio",
    resumen: "Exposición a empresas extranjeras, comprando y vendiendo en pesos.",
    explicacion: (
      <>
        Representan acciones de empresas extranjeras (Apple, Amazon,
        Coca-Cola, y cientos más) pero se compran y venden en pesos, en la
        Bolsa local, sin necesidad de sacar dólares del país ni abrir una
        cuenta en el exterior. Son, para la mayoría de los inversores
        argentinos, la forma más simple de tener exposición a empresas
        internacionales y, de paso, a una cobertura implícita contra la
        devaluación del peso — porque el precio en pesos del CEDEAR sigue al
        precio en dólares de la acción de origen.{" "}
        <Link
          href="/glosario/tipos-de-dolares"
          className="font-medium text-brand hover:text-brand-hover"
        >
          Acá explicamos
        </Link>{" "}
        por qué esa conversión usa puntualmente el dólar CCL.
      </>
    ),
  },
  {
    name: "ETFs (vía CEDEAR)",
    plazo: "Mediano a largo",
    riesgo: "Medio",
    resumen: "Canasta diversificada de un índice o sector completo.",
    explicacion: (
      <>
        Fondos que cotizan en bolsa y replican el comportamiento de un
        índice, sector o canasta de activos completa (por ejemplo, el
        S&amp;P 500) en una sola operación. En Argentina se accede a la
        mayoría de los ETFs más conocidos a través de su propio CEDEAR, de
        la misma forma que con una acción individual.
      </>
    ),
  },
  {
    name: "Acciones argentinas",
    plazo: "Mediano a largo",
    riesgo: "Medio-alto",
    resumen: "Participación directa en una empresa que cotiza en BYMA.",
    explicacion: (
      <>
        Participación directa en el capital de una empresa que cotiza en la
        Bolsa de Buenos Aires (BYMA), como YPF, Banco Galicia o Pampa
        Energía. Su precio depende tanto del desempeño de la empresa como
        del clima general del mercado local — en Argentina, eso incluye la
        variable política y macroeconómica de forma mucho más directa que
        en mercados más estables.
      </>
    ),
  },
];

/**
 * "De un vistazo" + detalle en un solo componente: cada fila muestra
 * siempre nombre, plazo, riesgo y una frase resumen; "Ver más" expande el
 * párrafo completo debajo, sin duplicar el contenido en otra parte de la
 * página (mismo patrón de acordeón que ya usa TermAccordion en /glosario).
 * Client Component por el estado de la fila abierta.
 */
export function InstrumentComparison() {
  const [openRow, setOpenRow] = useState<string | null>(null);

  return (
    <ul className="overflow-hidden rounded-lg border border-border">
      {INSTRUMENTS.map((row, i) => {
        const isOpen = openRow === row.name;
        return (
          <li key={row.name} className={cn(i !== 0 && "border-t border-border", "bg-surface")}>
            <button
              type="button"
              onClick={() => setOpenRow(isOpen ? null : row.name)}
              aria-expanded={isOpen}
              className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-medium text-foreground">{row.name}</span>
                  <span
                    className={cn(
                      "font-mono text-[11px] font-semibold uppercase tracking-wide",
                      RISK_STYLES[row.riesgo]
                    )}
                  >
                    {row.riesgo}
                  </span>
                  <span className="font-mono text-[11px] text-faint">· {row.plazo}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{row.resumen}</p>
              </div>
              <span className="mt-1 flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-brand">
                {isOpen ? "Ver menos" : "Ver más"}
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")}
                  aria-hidden
                />
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-border bg-surface-raised px-4 py-3.5">
                <p className="text-sm leading-relaxed text-foreground/90">{row.explicacion}</p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
