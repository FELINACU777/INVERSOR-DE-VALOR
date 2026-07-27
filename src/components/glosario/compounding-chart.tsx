"use client";

import Link from "next/link";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtMoney } from "@/lib/utils";

/**
 * Ejemplo fijo (no interactivo, a propósito) para ilustrar la diferencia
 * entre guardar plata sin invertir y reinvertir los rendimientos. Para
 * simular con números propios, el lector va a la calculadora real
 * (/calculadoras) — este gráfico es solo para que la idea se entienda de
 * un vistazo dentro del artículo.
 */
const MONTHLY = 50000;
const ANNUAL_RATE = 0.08;
const MONTHLY_RATE = Math.pow(1 + ANNUAL_RATE, 1 / 12) - 1;
const YEARS = 20;

interface Point {
  year: number;
  guardado: number;
  invertido: number;
}

function buildData(): Point[] {
  const points: Point[] = [{ year: 0, guardado: 0, invertido: 0 }];
  let invertido = 0;
  let guardado = 0;
  for (let year = 1; year <= YEARS; year++) {
    for (let m = 0; m < 12; m++) {
      invertido = invertido * (1 + MONTHLY_RATE) + MONTHLY;
      guardado += MONTHLY;
    }
    points.push({ year, guardado: Math.round(guardado), invertido: Math.round(invertido) });
  }
  return points;
}

const data = buildData();

export function CompoundingChart() {
  return (
    <div className="rounded-lg border border-border bg-surface p-5">
      <h3 className="mb-4 text-sm font-medium text-muted">
        Ejemplo: aportar {fmtMoney(MONTHLY)} por mes durante {YEARS} años
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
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
                v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`
              }
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              formatter={(value, name) => [
                fmtMoney(Number(value)),
                name === "guardado" ? "Guardado sin invertir" : "Invertido (interés compuesto)",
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
            <Line
              type="monotone"
              dataKey="guardado"
              stroke="var(--faint)"
              strokeWidth={2}
              dot={false}
              name="guardado"
            />
            <Line
              type="monotone"
              dataKey="invertido"
              stroke="var(--brand)"
              strokeWidth={2}
              dot={false}
              name="invertido"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-5 font-mono text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-faint" /> Guardado sin invertir
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-brand" /> Invertido (8 % anual)
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-faint">
        Ejemplo ilustrativo con una tasa fija del 8 % anual — no es una
        proyección garantizada. Simulá con tus propios números en la{" "}
        <Link href="/calculadoras" className="font-medium text-brand hover:text-brand-hover">
          calculadora de interés compuesto
        </Link>
        .
      </p>
    </div>
  );
}
