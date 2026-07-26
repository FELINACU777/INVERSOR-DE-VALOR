import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn, fmt, fmtPct } from "@/lib/utils";
import { SentimentBadge } from "@/components/ui/badge";
import type { MarketConclusion, MarketIndicator, Sentiment } from "@/lib/types";

const SENTIMENT_LABEL: Record<Sentiment, string> = {
  positive: "Positivo",
  neutral: "Alerta",
  negative: "Negativo",
};

const BORDER: Record<Sentiment, string> = {
  positive: "border-l-positive",
  neutral: "border-l-warning",
  negative: "border-l-negative",
};

/**
 * Tarjeta de un indicador del radar: valor + variación diaria y, si el
 * motor de lógica generó una conclusión para este indicador, su lectura
 * automática justo debajo (mismo lugar, en vez de una lista aparte).
 */
export function IndicatorCard({
  indicator,
  conclusion,
  note,
}: {
  indicator: MarketIndicator;
  conclusion?: MarketConclusion;
  /** Aclaración opcional, colapsada detrás de un ícono (i) clickeable (sin JS: usa <details> nativo). */
  note?: string;
}) {
  const pct = indicator.changePct;
  const direction = pct === undefined ? "flat" : pct > 0.02 ? "up" : pct < -0.02 ? "down" : "flat";

  return (
    <div
      className={cn(
        "card-hover rounded-lg border border-border bg-surface p-4",
        conclusion && "border-l-4",
        conclusion && BORDER[conclusion.sentiment]
      )}
    >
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

      {conclusion && (
        <div className="mt-3 border-t border-border pt-3">
          <SentimentBadge sentiment={conclusion.sentiment}>
            {SENTIMENT_LABEL[conclusion.sentiment]}
          </SentimentBadge>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">
            {conclusion.text}
          </p>
        </div>
      )}

      {note && (
        <details className="group mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11px] font-medium text-faint transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-[9px] font-semibold group-open:border-brand group-open:text-brand">
              i
            </span>
            Un matiz sobre esta lectura
          </summary>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">{note}</p>
        </details>
      )}
    </div>
  );
}
