import { cn } from "@/lib/utils";
import { SentimentBadge } from "@/components/ui/badge";
import type { Sentiment } from "@/lib/types";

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
 * Diagnóstico general del clima de mercado (agregado de todas las
 * conclusiones). La lectura por indicador ya no vive acá: se muestra
 * integrada en cada IndicatorCard, justo debajo de su valor.
 */
export function MarketConclusions({
  overall,
}: {
  overall: { sentiment: Sentiment; text: string };
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border border-l-4 bg-surface-raised px-5 py-4",
        BORDER[overall.sentiment]
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
          Diagnóstico general
        </h3>
        <SentimentBadge sentiment={overall.sentiment}>
          {SENTIMENT_LABEL[overall.sentiment]}
        </SentimentBadge>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed">{overall.text}</p>
    </div>
  );
}
