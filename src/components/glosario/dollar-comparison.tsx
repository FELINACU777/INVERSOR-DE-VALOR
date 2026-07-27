import Link from "next/link";

interface DollarRow {
  label: string;
  sublabel: string;
  /** Valor de ejemplo, no una cotización real (ver aviso debajo del cuadro). */
  value: number;
}

const DOLARES: DollarRow[] = [
  { label: "Oficial", sublabel: "Mercado regulado", value: 1000 },
  { label: "MEP", sublabel: "Dólar bolsa", value: 1230 },
  { label: "CCL", sublabel: "Contado con liquidación", value: 1260 },
  { label: "Blue", sublabel: "Mercado informal", value: 1280 },
];

/**
 * Comparación con valores de ejemplo fijos, no datos en vivo: el objetivo
 * es que se entienda de un vistazo que existen varias cotizaciones y cómo
 * se ordenan entre sí, no reemplazar al Radar de mercado (que sí tiene el
 * dato real actualizado).
 */
export function DollarComparison() {
  const oficial = DOLARES[0].value;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {DOLARES.map((d) => {
          const brecha = ((d.value - oficial) / oficial) * 100;
          return (
            <div key={d.label} className="rounded-lg border border-border bg-surface p-4">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                {d.label}
              </h4>
              <p className="mt-0.5 text-[11px] leading-snug text-faint">{d.sublabel}</p>
              <p className="mt-3 font-mono text-xl font-semibold tabular-nums">
                $ {d.value.toLocaleString("es-AR")}
              </p>
              {brecha > 0 && (
                <p className="mt-1 font-mono text-[11px] text-faint">
                  +{brecha.toFixed(0)} % vs. oficial
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-faint">
        Valores de ejemplo, no cotizaciones reales. Para el dato actualizado
        de MEP, CCL y la brecha contra el oficial, ver el{" "}
        <Link href="/radar" className="font-medium text-brand hover:text-brand-hover">
          Radar de mercado
        </Link>
        .
      </p>
    </div>
  );
}
