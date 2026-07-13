import { cn } from "@/lib/utils";
import { SentimentBadge } from "@/components/ui/badge";
import type { MarketConclusion, Sentiment } from "@/lib/types";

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

/** Panel de conclusiones generadas por el motor de lógica. */
export function MarketConclusions({
  conclusions,
  overall,
}: {
  conclusions: MarketConclusion[];
  overall: { sentiment: Sentiment; text: string };
}) {
  return (
    <div>
      {/* Diagnóstico general */}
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

      {/* Conclusiones por indicador */}
      <ul className="mt-4 grid gap-3 lg:grid-cols-2">
        {conclusions.map((c) => (
          <li
            key={c.indicatorId}
            className={cn(
              "rounded-lg border border-border border-l-4 bg-surface px-4 py-3",
              BORDER[c.sentiment]
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                {c.title}
              </h4>
              <SentimentBadge sentiment={c.sentiment}>
                {SENTIMENT_LABEL[c.sentiment]}
              </SentimentBadge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              {c.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
