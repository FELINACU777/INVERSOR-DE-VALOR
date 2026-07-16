"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DailyVisits {
  date: string;
  pageviews: number;
  visitors: number;
}

/** Gráfico de visitas diarias (últimos 30 días). Mismos tokens de color/tipografía que el gráfico de calculadora/compound-calculator.tsx. */
export function VisitsChart({ daily }: { daily: DailyVisits[] }) {
  if (daily.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted">
        Todavía no hay datos de tráfico para graficar.
      </p>
    );
  }

  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={daily} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="var(--faint)"
            tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
            tickFormatter={(d: string) => d.slice(5)}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            stroke="var(--faint)"
            tick={{ fontSize: 11, fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
            width={36}
            allowDecimals={false}
          />
          <Tooltip
            formatter={(value) => [value, "Visitas"]}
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
            dataKey="pageviews"
            stroke="var(--brand)"
            strokeWidth={1.5}
            fill="url(#fillVisits)"
            name="pageviews"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
