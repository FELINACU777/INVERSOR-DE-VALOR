import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SentimentBadge } from "@/components/ui/badge";
import { fmtDate, fmtPrice } from "@/lib/utils";
import type { Report, Sentiment } from "@/lib/types";

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

/**
 * Tarjeta promocional para destacar los análisis recién publicados en la
 * landing (distinta de ReportCard, que es la tarjeta "de listado" en
 * /analisis): acá el objetivo es llamar la atención, no solo informar.
 *
 * Borde animado (conic-gradient marrón de marca ↔ verde institucional
 * girando, ver ".spin-border" en globals.css) en las dos tarjetas por
 * igual, sobre superficie blanca — consistente con el resto del sitio.
 */
export function FeaturedReportCard({ report }: { report: Report }) {
  return (
    <Link
      href={`/analisis/${report.slug}`}
      className="spin-border group relative block rounded-lg p-[2.5px] shadow-[0_18px_36px_rgba(47,158,117,0.22)] transition-all duration-200 hover:-translate-y-1.5"
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[5px] bg-surface p-6">
        {/* Barra de acento superior: el mismo guiño de marca (terracota → teal)
            que ya aparece en el italic del H1, acá como refuerzo visual. */}
        <span
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand via-[#c96442] to-[#0d7d74]"
          aria-hidden
        />

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-positive-dim px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-positive">
            <Sparkles className="h-3 w-3" aria-hidden />
            Recién publicado
          </span>

          {report.isFree ? (
            <span className="inline-flex items-center rounded-full border border-positive/30 bg-positive-dim px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-positive">
              Gratis
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-brand/30 bg-[#f3ece0] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-brand">
              {fmtPrice(report.price ?? 0, report.currency ?? "ARS")}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-faint">{fmtDate(report.publishedAt)}</span>
          {report.sector && (
            <span className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-faint">
              {report.sector}
            </span>
          )}
          {report.sentiment && (
            <SentimentBadge sentiment={report.sentiment}>
              {VERDICT_LABEL[report.sentiment]}
            </SentimentBadge>
          )}
        </div>

        <h3 className="mt-3 font-serif text-[21px] font-semibold leading-snug tracking-tight text-foreground group-hover:text-brand">
          {report.title}
        </h3>

        {report.subtitle && <p className="mt-1.5 text-sm text-muted">{report.subtitle}</p>}

        {report.summary && (
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#5a6168]">
            {report.summary}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
            Ver análisis completo
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
