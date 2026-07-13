import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { REPORTS } from "@/data/reports";
import { SectionHeader } from "@/components/ui/section-header";
import { SentimentBadge } from "@/components/ui/badge";
import { fmtDate } from "@/lib/utils";
import type { Sentiment } from "@/lib/types";

export const metadata: Metadata = {
  title: "Análisis fundamentales",
  description:
    "Reportes de análisis fundamental con múltiplos y conclusiones claras.",
};

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

export default function AnalisisPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Análisis fundamentales"
        title="Reportes de empresas, sin la jerga"
        description="Cada reporte resume la tesis, los múltiplos clave (PER, EV/EBITDA, ROE) y los riesgos en un formato pensado para leerse en minutos."
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {REPORTS.map((report) => (
          <Link
            key={report.slug}
            href={`/analisis/${report.slug}`}
            className="group flex flex-col rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand/50 hover:bg-surface-raised"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm font-semibold text-brand">
                {report.ticker}
              </span>
              <SentimentBadge sentiment={report.verdict}>
                {VERDICT_LABEL[report.verdict]}
              </SentimentBadge>
            </div>
            <h2 className="mt-3 font-medium leading-snug tracking-tight group-hover:text-brand">
              {report.title}
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
              {report.summary}
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono text-xs text-faint">
              <span>
                {report.sector} · {fmtDate(report.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1 transition-colors group-hover:text-brand">
                Leer reporte
                <ArrowRight className="h-3 w-3" aria-hidden />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
