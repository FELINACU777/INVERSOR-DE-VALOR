"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtPct, fmtPrice } from "@/lib/utils";

/**
 * Calculadora de carry trade en pesos: entra en un instrumento en ARS a un
 * tipo de cambio de entrada, y evalúa el resultado en USD según dónde cierre
 * el dólar oficial contra la banda cambiaria proyectada.
 *
 * Toda la lógica (normalización de tasas, breakeven, devaluación implícita,
 * proyección de bandas y escenarios) replica el prototipo funcional
 * validado por el usuario — acá solo cambia la capa visual, adaptada al
 * sistema de diseño del sitio (tokens de globals.css, recharts en vez de
 * SVG a mano, mismos componentes de card/tabla que el resto del proyecto).
 */

type TipoTasa = "TEM" | "TNA" | "TEA";

interface Scenario {
  nombre: string;
  descripcion: string;
  tc: number;
  capitalFinal: number;
  nominalPct: number;
  realPct: number;
  resultado: "Ganás" | "Perdés" | "Empate";
  tono: "positive" | "warning" | "negative";
}

interface ChartPoint {
  tc: number;
  nominal: number;
  real: number;
}

/** Normaliza cualquier tasa de entrada a tasa efectiva mensual (TEM). */
function normalizeMonthlyRate(rateInputPct: number, tipo: TipoTasa): number {
  const r = rateInputPct / 100;
  if (tipo === "TNA") return r / 12;
  if (tipo === "TEA") return Math.pow(1 + r, 1 / 12) - 1;
  return r; // ya es TEM
}

/** Capital final en USD: se pasa a pesos al TC de entrada, capitaliza en ARS, y se vuelve a dolarizar al TC de cierre. */
function finalCapitalUSD(
  capitalUSD: number,
  tc0: number,
  tcCierre: number,
  rMonthly: number,
  meses: number
): number {
  return capitalUSD * (tc0 / tcCierre) * Math.pow(1 + rMonthly, meses);
}

function nominalReturnPct(capitalFinalUSD: number, capitalUSD: number): number {
  return (capitalFinalUSD / capitalUSD - 1) * 100;
}

function realReturnPct(nominalPct: number, inflacionMensualPct: number, meses: number): number {
  return (
    ((1 + nominalPct / 100) / Math.pow(1 + inflacionMensualPct / 100, meses) - 1) * 100
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  step,
  min,
  prefix,
  suffix,
  help,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  min?: number;
  prefix?: string;
  suffix?: string;
  help?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-faint">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={Number.isNaN(value) ? "" : value}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full rounded border border-border bg-surface py-2 pr-14 font-mono text-sm focus:border-brand focus:outline-none"
          style={{ paddingLeft: prefix ? "1.75rem" : "0.75rem" }}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-faint">
            {suffix}
          </span>
        )}
      </div>
      {help && <p className="mt-1 text-[11px] leading-snug text-faint">{help}</p>}
    </div>
  );
}

const SEMAFORO_STYLES: Record<
  "positive" | "warning" | "negative",
  { bg: string; text: string; border: string; dot: string }
> = {
  positive: {
    bg: "bg-positive-dim",
    text: "text-positive",
    border: "border-positive/30",
    dot: "bg-positive",
  },
  warning: {
    bg: "bg-warning-dim",
    text: "text-warning",
    border: "border-warning/30",
    dot: "bg-warning",
  },
  negative: {
    bg: "bg-negative-dim",
    text: "text-negative",
    border: "border-negative/30",
    dot: "bg-negative",
  },
};

const ROW_BG: Record<"positive" | "warning" | "negative", string> = {
  positive: "bg-positive-dim/50",
  warning: "bg-warning-dim/50",
  negative: "bg-negative-dim/50",
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0].payload;
  return (
    <div
      className="rounded-md border px-3 py-2 font-mono text-xs"
      style={{
        background: "var(--surface-raised)",
        borderColor: "var(--border-strong)",
      }}
    >
      <p className="font-semibold text-foreground">Dólar: {fmtPrice(p.tc, "ARS")}</p>
      <p className="mt-0.5 text-muted">
        Nominal {fmtPct(p.nominal)} · Real {fmtPct(p.real)}
      </p>
    </div>
  );
}

export function CarryTradeCalculator() {
  const [capitalUSD, setCapitalUSD] = useState(10000);
  const [tc0, setTc0] = useState(1450);
  const [tasaInput, setTasaInput] = useState(3.5);
  const [tipoTasa, setTipoTasa] = useState<TipoTasa>("TEM");
  const [meses, setMeses] = useState(6);
  const [inflacionUSD, setInflacionUSD] = useState(0.3);
  const [piso0, setPiso0] = useState(900);
  const [techo0, setTecho0] = useState(1850);
  const [ritmoBanda, setRitmoBanda] = useState(1.9);

  const errors = useMemo(() => {
    const list: string[] = [];
    if (!(capitalUSD > 0)) list.push("El capital inicial debe ser mayor a 0.");
    if (!(tc0 > 0)) list.push("El dólar oficial de entrada debe ser mayor a 0.");
    if (!(Number.isFinite(meses) && meses >= 1)) list.push("El plazo mínimo es 1 mes.");
    if (!(piso0 < techo0)) list.push("El piso de banda debe ser menor al techo.");
    return list;
  }, [capitalUSD, tc0, meses, piso0, techo0]);

  const resultado = useMemo(() => {
    if (errors.length > 0) return null;

    const rMonthly = normalizeMonthlyRate(tasaInput || 0, tipoTasa);
    const n = Math.round(meses);
    const ritmo = ritmoBanda || 0;
    const piInf = inflacionUSD || 0;

    const pisoN = piso0 * Math.pow(1 + ritmo / 100, n);
    const techoN = techo0 * Math.pow(1 + ritmo / 100, n);
    const puntoMedioN = (pisoN + techoN) / 2;

    const breakeven = tc0 * Math.pow(1 + rMonthly, n);
    const devalImplicitaPct = (Math.pow(breakeven / tc0, 1 / n) - 1) * 100;

    let semaforo: { tono: "positive" | "warning" | "negative"; texto: string };
    if (breakeven > techoN) {
      semaforo = {
        tono: "positive",
        texto: `Favorable en todo el rango proyectado de la banda: el breakeven (${fmtPrice(
          breakeven,
          "ARS"
        )}) queda por encima del techo proyectado.`,
      };
    } else if (breakeven < pisoN) {
      semaforo = {
        tono: "negative",
        texto: `Desfavorable en todo el rango proyectado de la banda: el breakeven (${fmtPrice(
          breakeven,
          "ARS"
        )}) queda por debajo del piso proyectado.`,
      };
    } else {
      const margenAFavor = ((breakeven - pisoN) / (techoN - pisoN)) * 100;
      semaforo = {
        tono: "warning",
        texto: `Resultado incierto: el breakeven cae dentro de la banda proyectada. Margen a favor: ${margenAFavor.toFixed(
          1
        )}% del ancho de la banda.`,
      };
    }

    const buildScenario = (
      nombre: string,
      descripcion: string,
      tc: number
    ): Scenario => {
      const capitalFinal = finalCapitalUSD(capitalUSD, tc0, tc, rMonthly, n);
      const nominalPct = nominalReturnPct(capitalFinal, capitalUSD);
      const realPct = realReturnPct(nominalPct, piInf, n);
      const resultado: Scenario["resultado"] =
        Math.abs(tc - breakeven) < 1e-6 ? "Empate" : tc < breakeven ? "Ganás" : "Perdés";
      const tono: Scenario["tono"] =
        resultado === "Ganás" ? "positive" : resultado === "Empate" ? "warning" : "negative";
      return { nombre, descripcion, tc, capitalFinal, nominalPct, realPct, resultado, tono };
    };

    const scenarios: Scenario[] = [
      buildScenario("Piso de banda", "proyectado a los " + n + " meses", pisoN),
      buildScenario("Punto medio", "de la banda proyectada", puntoMedioN),
      buildScenario("Techo de banda", "proyectado a los " + n + " meses", techoN),
      buildScenario("Dólar breakeven", "punto de indiferencia de la operación", breakeven),
      buildScenario("Estrés", "banda no sostenida, techo +15%", techoN * 1.15),
    ];

    const xMin = pisoN * 0.9;
    const xMax = techoN * 1.15;
    const N = 60;
    const chartData: ChartPoint[] = [];
    for (let i = 0; i <= N; i++) {
      const tc = xMin + ((xMax - xMin) * i) / N;
      const capitalFinal = finalCapitalUSD(capitalUSD, tc0, tc, rMonthly, n);
      const nominal = nominalReturnPct(capitalFinal, capitalUSD);
      const real = realReturnPct(nominal, piInf, n);
      chartData.push({ tc, nominal, real });
    }

    return {
      pisoN,
      techoN,
      breakeven,
      devalImplicitaPct,
      semaforo,
      scenarios,
      chartData,
      xMin,
      xMax,
      clampedBreakeven: Math.min(Math.max(breakeven, xMin), xMax),
      n,
    };
  }, [capitalUSD, tc0, tasaInput, tipoTasa, meses, inflacionUSD, piso0, techo0, ritmoBanda, errors]);

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* ── Panel de inputs ────────────────────────────────────────────── */}
      <div className="space-y-5 rounded-lg border border-border bg-surface p-5">
        <NumberField
          id="ct-capital"
          label="Capital inicial"
          value={capitalUSD}
          onChange={setCapitalUSD}
          step={100}
          min={0}
          prefix="US$"
        />
        <NumberField
          id="ct-tc0"
          label="Dólar oficial de entrada"
          value={tc0}
          onChange={setTc0}
          step={1}
          min={0}
          prefix="$"
        />
        <NumberField
          id="ct-tasa"
          label="Tasa del instrumento"
          value={tasaInput}
          onChange={setTasaInput}
          step={0.1}
          suffix="%"
          help="Rendimiento del plazo fijo, letra o bono en pesos"
        />
        <div>
          <label htmlFor="ct-tipo-tasa" className="mb-1.5 block text-sm font-medium">
            Tipo de tasa
          </label>
          <select
            id="ct-tipo-tasa"
            value={tipoTasa}
            onChange={(e) => setTipoTasa(e.target.value as TipoTasa)}
            className="w-full rounded border border-border bg-surface px-3 py-2 text-sm focus:border-brand focus:outline-none"
          >
            <option value="TEM">TEM (efectiva mensual)</option>
            <option value="TNA">TNA (nominal anual)</option>
            <option value="TEA">TEA (efectiva anual)</option>
          </select>
          <p className="mt-1 text-[11px] leading-snug text-faint">
            Se normaliza siempre a tasa efectiva mensual antes de calcular
          </p>
        </div>
        <NumberField
          id="ct-meses"
          label="Plazo"
          value={meses}
          onChange={setMeses}
          step={1}
          min={1}
          suffix="meses"
        />
        <NumberField
          id="ct-inflacion"
          label="Inflación mensual EE.UU."
          value={inflacionUSD}
          onChange={setInflacionUSD}
          step={0.05}
          suffix="%"
          help="Solo afecta el rendimiento real, no el nominal ni el breakeven"
        />
        <NumberField
          id="ct-piso"
          label="Piso de banda actual"
          value={piso0}
          onChange={setPiso0}
          step={1}
          prefix="$"
        />
        <NumberField
          id="ct-techo"
          label="Techo de banda actual"
          value={techo0}
          onChange={setTecho0}
          step={1}
          prefix="$"
        />
        <NumberField
          id="ct-ritmo"
          label="Ritmo de crawling mensual esperado"
          value={ritmoBanda}
          onChange={setRitmoBanda}
          step={0.1}
          suffix="%"
          help="Último dato de inflación INDEC (rezago t-2) que mueve piso y techo cada mes"
        />
      </div>

      {/* ── Resultados ─────────────────────────────────────────────────── */}
      <div className="space-y-5">
        {errors.length > 0 && (
          <div className="rounded-lg border border-negative/30 bg-negative-dim px-4 py-3 text-sm text-negative">
            {errors.join(" ")}
          </div>
        )}

        {resultado && (
          <>
            {/* Tarjetas resumen */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted">Dólar breakeven</p>
                <p className="mt-1 font-mono text-lg font-semibold">
                  {fmtPrice(resultado.breakeven, "ARS")}
                </p>
                <p className="mt-0.5 text-[11px] text-faint">a {resultado.n} meses</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted">Devaluación implícita</p>
                <p className="mt-1 font-mono text-lg font-semibold">
                  {fmtPct(resultado.devalImplicitaPct)}
                </p>
                <p className="mt-0.5 text-[11px] text-faint">
                  mensual, vs. crawling {fmtPct(ritmoBanda)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted">Piso proyectado</p>
                <p className="mt-1 font-mono text-lg font-semibold">
                  {fmtPrice(resultado.pisoN, "ARS")}
                </p>
                <p className="mt-0.5 text-[11px] text-faint">a {resultado.n} meses</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted">Techo proyectado</p>
                <p className="mt-1 font-mono text-lg font-semibold">
                  {fmtPrice(resultado.techoN, "ARS")}
                </p>
                <p className="mt-0.5 text-[11px] text-faint">a {resultado.n} meses</p>
              </div>
            </div>

            {/* Semáforo */}
            <div
              className={`flex items-start gap-3 rounded-lg border p-4 text-sm leading-relaxed ${
                SEMAFORO_STYLES[resultado.semaforo.tono].bg
              } ${SEMAFORO_STYLES[resultado.semaforo.tono].text} ${
                SEMAFORO_STYLES[resultado.semaforo.tono].border
              }`}
            >
              <span
                className={`mt-1 h-2.5 w-2.5 flex-none rounded-full ${
                  SEMAFORO_STYLES[resultado.semaforo.tono].dot
                }`}
              />
              <span>{resultado.semaforo.texto}</span>
            </div>

            {/* Gráfico de sensibilidad */}
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-medium text-muted">
                Sensibilidad del rendimiento según dónde cierre el dólar oficial
              </h2>
              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={resultado.chartData}
                    margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="tc"
                      type="number"
                      domain={[resultado.xMin, resultado.xMax]}
                      stroke="var(--faint)"
                      tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
                      tickFormatter={(v: number) => `$${Math.round(v)}`}
                      axisLine={{ stroke: "var(--border)" }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--faint)"
                      tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
                      tickFormatter={(v: number) => `${v.toFixed(0)}%`}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <Tooltip content={<CustomTooltip />} />

                    {/* Zona "ganás" a la izquierda del breakeven, "perdés" a la derecha */}
                    {resultado.clampedBreakeven > resultado.xMin && (
                      <ReferenceArea
                        x1={resultado.xMin}
                        x2={resultado.clampedBreakeven}
                        fill="var(--positive)"
                        fillOpacity={0.06}
                        ifOverflow="visible"
                      />
                    )}
                    {resultado.clampedBreakeven < resultado.xMax && (
                      <ReferenceArea
                        x1={resultado.clampedBreakeven}
                        x2={resultado.xMax}
                        fill="var(--negative)"
                        fillOpacity={0.06}
                        ifOverflow="visible"
                      />
                    )}

                    {/* Banda cambiaria proyectada */}
                    <ReferenceArea
                      x1={resultado.pisoN}
                      x2={resultado.techoN}
                      fill="var(--brand)"
                      fillOpacity={0.07}
                      stroke="var(--brand)"
                      strokeOpacity={0.4}
                      strokeDasharray="4 3"
                      ifOverflow="visible"
                    />

                    <ReferenceLine y={0} stroke="var(--faint)" strokeDasharray="2 3" />
                    <ReferenceLine
                      x={resultado.breakeven}
                      stroke="var(--negative)"
                      strokeWidth={1.5}
                      strokeDasharray="5 3"
                      ifOverflow="visible"
                      label={{
                        value: `Breakeven $${resultado.breakeven.toFixed(0)}`,
                        position: "insideTopLeft",
                        fill: "var(--negative)",
                        fontSize: 10.5,
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="nominal"
                      stroke="var(--foreground)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-positive" /> Ganás
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-negative" /> Perdés
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-brand" /> Banda proyectada
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-foreground" /> Rendimiento nominal
                </span>
              </div>
            </div>

            {/* Tabla de escenarios */}
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-medium text-muted">Escenarios</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted">
                      <th className="pb-2 pr-3 font-medium">Escenario</th>
                      <th className="pb-2 pr-3 text-right font-medium">Dólar oficial</th>
                      <th className="pb-2 pr-3 text-right font-medium">Capital final</th>
                      <th className="pb-2 pr-3 text-right font-medium">Rend. nominal</th>
                      <th className="pb-2 pr-3 text-right font-medium">Rend. real</th>
                      <th className="pb-2 text-right font-medium">Resultado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.scenarios.map((s) => (
                      <tr key={s.nombre} className={`border-b border-border ${ROW_BG[s.tono]}`}>
                        <td className="py-2.5 pr-3">
                          <span className="font-medium">{s.nombre}</span>
                          <span className="block text-[11px] text-faint">{s.descripcion}</span>
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono">
                          {fmtPrice(s.tc, "ARS")}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono">
                          {fmtPrice(s.capitalFinal, "USD")}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono">
                          {fmtPct(s.nominalPct)}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono">{fmtPct(s.realPct)}</td>
                        <td
                          className={`py-2.5 text-right font-mono font-medium ${
                            SEMAFORO_STYLES[s.tono].text
                          }`}
                        >
                          {s.resultado}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <p className="text-xs leading-relaxed text-faint">
          Todos los valores son inputs manuales: la calculadora no busca
          cotizaciones ni datos de bandas cambiarias automáticamente. Es una
          herramienta educativa para estimar el resultado de un carry trade
          en pesos, no una recomendación de inversión.
        </p>
      </div>
    </div>
  );
}
