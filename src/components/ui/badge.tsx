import { cn } from "@/lib/utils";
import type { Sentiment } from "@/lib/types";

const SENTIMENT_STYLES: Record<Sentiment, string> = {
  positive: "bg-positive-dim text-positive border-positive/30",
  neutral: "bg-warning-dim text-warning border-warning/30",
  negative: "bg-negative-dim text-negative border-negative/30",
};

export function SentimentBadge({
  sentiment,
  children,
  className,
}: {
  sentiment: Sentiment;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide",
        SENTIMENT_STYLES[sentiment],
        className
      )}
    >
      {children}
    </span>
  );
}
