import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn, fmt, fmtPct } from "@/lib/utils";
import type { MarketIndicator } from "@/lib/types";

/** Tarjeta de un indicador del radar: valor en monospace + variación diaria. */
export function IndicatorCard({ indicator }: { indicator: MarketIndicator }) {
  const pct = indicator.changePct;
  const direction = pct === undefined ? "flat" : pct > 0.02 ? "up" : pct < -0.02 ? "down" : "flat";

  return (
    <div className="card-hover rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
            {indicator.label}
          </h3>
          {indicator.sublabel && (
            <p className="mt-0.5 text-[11px] leading-snug text-faint">
              {indicator.sublabel}
            </p>
          )}
        </div>
        {indicator.stale && (
          <span
            className="rounded bg-warning-dim px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning"
            title="Dato de referencia: la fuente no respondió"
          >
            ref
          </span>
        )}
      </div>

      <p className="mt-3 font-mono text-2xl font-semibold tabular-nums tracking-tight">
        {fmt(indicator.value, indicator.value >= 1000 ? 0 : 2)}
        {indicator.unit && (
          <span className="ml-1.5 text-xs font-normal text-faint">
            {indicator.unit}
          </span>
        )}
      </p>

      <div className="mt-2 flex items-center justify-between">
        {pct !== undefined ? (
          <span
            className={cn(
              "flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums",
              direction === "up" && "text-positive",
              direction === "down" && "text-negative",
              direction === "flat" && "text-muted"
            )}
          >
            {direction === "up" && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />}
            {direction === "down" && <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />}
            {direction === "flat" && <Minus className="h-3.5 w-3.5" aria-hidden />}
            {fmtPct(pct)}
          </span>
        ) : (
          <span className="font-mono text-xs text-faint">—</span>
        )}
        <span className="font-mono text-[10px] text-faint">{indicator.source}</span>
      </div>
    </div>
  );
}
