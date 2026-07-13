import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileX } from "lucide-react";
import { getReports } from "@/lib/reports";
import { SectionHeader } from "@/components/ui/section-header";
import { SentimentBadge } from "@/components/ui/badge";
import { fmtDate } from "@/lib/utils";
import type { Sentiment } from "@/lib/types";

export const metadata: Metadata = {
  title: "Análisis fundamentales",
  description:
    "Reportes de análisis fundamental con múltiplos y conclusiones claras.",
};

export const revalidate = 60;

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

export default async function AnalisisPage() {
  const reports = await getReports();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Análisis fundamentales"
        title="Reportes de empresas, sin la jerga"
        description="Cada reporte resume la tesis, los múltiplos clave y los riesgos en un formato pensado para leerse en minutos."
      />

      {reports.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <FileX className="h-8 w-8 text-faint" aria-hidden />
          <p className="text-sm text-muted">
            Todavía no hay reportes publicados. El admin puede subir el primero
            desde <span className="font-mono text-faint">/admin</span>.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {reports.map((report) => (
            <Link
              key={report.slug}
              href={`/analisis/${report.slug}`}
              className="group flex flex-col rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand/50 hover:bg-surface-raised"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-faint">
                  {fmtDate(report.publishedAt)}
                </span>
                {report.sentiment && (
                  <SentimentBadge sentiment={report.sentiment}>
                    {VERDICT_LABEL[report.sentiment]}
                  </SentimentBadge>
                )}
              </div>
              <h2 className="mt-3 font-medium leading-snug tracking-tight group-hover:text-brand">
                {report.title}
              </h2>
              {report.summary && (
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {report.summary}
                </p>
              )}
              <div className="mt-4 flex items-center justify-end border-t border-border pt-3 font-mono text-xs text-faint">
                <span className="inline-flex items-center gap-1 transition-colors group-hover:text-brand">
                  Leer reporte
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
