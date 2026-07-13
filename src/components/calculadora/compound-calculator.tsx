"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtMoney } from "@/lib/utils";

/** Rendimiento anual fijo asumido por la simulación. */
const ANNUAL_RATE = 0.08;
const WEEKS_PER_YEAR = 52;
/** Tasa semanal equivalente para capitalización compuesta semanal. */
const WEEKLY_RATE = Math.pow(1 + ANNUAL_RATE, 1 / WEEKS_PER_YEAR) - 1;

interface YearPoint {
  year: number;
  aportado: number;
  interes: number;
  total: number;
}

/** Simula semana a semana: interés compuesto + aporte al cierre de cada semana. */
function simulate(initial: number, weekly: number, years: number): YearPoint[] {
  const points: YearPoint[] = [
    { year: 0, aportado: initial, interes: 0, total: initial },
  ];
  let balance = initial;
  let contributed = initial;

  for (let year = 1; year <= years; year++) {
    for (let week = 0; week < WEEKS_PER_YEAR; week++) {
      balance = balance * (1 + WEEKLY_RATE) + weekly;
      contributed += weekly;
    }
    points.push({
      year,
      aportado: Math.round(contributed),
      interes: Math.round(balance - contributed),
      total: Math.round(balance),
    });
  }
  return points;
}

function NumberField({
  id,
  label,
  value,
  onChange,
  step,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  step: number;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-faint">
          $
        </span>
        <input
          id={id}
          type="number"
          min={0}
          step={step}
          value={Number.isNaN(value) ? "" : value}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full rounded border border-border bg-surface py-2 pl-7 pr-14 font-mono text-sm focus:border-brand focus:outline-none"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-faint">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function CompoundCalculator() {
  const [initial, setInitial] = useState(1000);
  const [weekly, setWeekly] = useState(50);
  const [years, setYears] = useState(20);

  const data = useMemo(
    () => simulate(initial || 0, weekly || 0, years),
    [initial, weekly, years]
  );
  const last = data[data.length - 1];

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* ── Panel de inputs ────────────────────────────────────────────── */}
      <div className="space-y-5 rounded-lg border border-border bg-surface p-5">
        <NumberField
          id="initial"
          label="Inversión inicial"
          value={initial}
          onChange={setInitial}
          step={100}
        />
        <NumberField
          id="weekly"
          label="Aportes semanales"
          value={weekly}
          onChange={setWeekly}
          step={10}
          suffix="/sem"
        />
        <div>
          <label htmlFor="years" className="mb-1.5 block text-sm font-medium">
            Horizonte: <span className="font-mono text-brand">{years} años</span>
          </label>
          <input
            id="years"
            type="range"
            min={1}
            max={40}
            value={years}
            onChange={(e) => setYears(e.target.valueAsNumber)}
            className="w-full accent-[var(--brand)]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-faint">
            <span>1</span>
            <span>40</span>
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Total aportado</span>
            <span>{fmtMoney(last.aportado)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Interés generado</span>
            <span className="text-positive">{fmtMoney(last.interes)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base">
            <span className="font-medium">Capital final</span>
            <span className="font-semibold text-brand">{fmtMoney(last.total)}</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-faint">
          Simulación con rendimiento anual fijo del 8 % capitalizado
          semanalmente. Los rendimientos reales varían: esto es una herramienta
          educativa, no una proyección garantizada.
        </p>
      </div>

      {/* ── Gráfico de evolución ───────────────────────────────────────── */}
      <div className="rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-medium text-muted">
          Evolución del capital ({years} años, 8 % anual)
        </h2>
        <div className="h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="fillAportado" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--muted)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--muted)" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="fillInteres" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--positive)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="year"
                stroke="var(--faint)"
                tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
                tickFormatter={(y: number) => `${y}a`}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis
                stroke="var(--faint)"
                tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
                tickFormatter={(v: number) =>
                  v >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(1)}M`
                    : v >= 1000
                      ? `${Math.round(v / 1000)}k`
                      : `${v}`
                }
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip
                formatter={(value, name) => [
                  fmtMoney(Number(value)),
                  name === "aportado" ? "Capital aportado" : "Interés compuesto",
                ]}
                labelFormatter={(y) => `Año ${y}`}
                contentStyle={{
                  background: "var(--surface-raised)",
                  border: "1px solid var(--border-strong)",
                  borderRadius: 6,
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                }}
                itemStyle={{ color: "var(--foreground)" }}
                labelStyle={{ color: "var(--muted)" }}
              />
              <Area
                type="monotone"
                dataKey="aportado"
                stackId="capital"
                stroke="var(--muted)"
                strokeWidth={1.5}
                fill="url(#fillAportado)"
                name="aportado"
              />
              <Area
                type="monotone"
                dataKey="interes"
                stackId="capital"
                stroke="var(--positive)"
                strokeWidth={1.5}
                fill="url(#fillInteres)"
                name="interes"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex gap-5 font-mono text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted" /> Capital aportado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-positive" /> Interés compuesto
          </span>
        </div>
      </div>
    </div>
  );
}
