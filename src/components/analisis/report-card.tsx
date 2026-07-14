import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SentimentBadge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { fmtDate, fmtPrice } from "@/lib/utils";
import type { Report, Sentiment } from "@/lib/types";

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

/**
 * Tarjeta de análisis en /analisis. Gratuitos: link directo al PDF ("Ver
 * PDF"). Pagos: precio + "Agregar al carrito" (no hay checkout todavía, ver
 * lib/cart-context.tsx). Server Component: el único pedazo que necesita
 * estado de cliente (el botón de carrito) está aislado en AddToCartButton.
 */
export function ReportCard({ report }: { report: Report }) {
  return (
    <div className="card-hover flex flex-col rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-faint">
            {fmtDate(report.publishedAt)}
          </span>
          {report.sector && (
            <span className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-faint">
              {report.sector}
            </span>
          )}
        </div>
        {report.sentiment && (
          <SentimentBadge sentiment={report.sentiment}>
            {VERDICT_LABEL[report.sentiment]}
          </SentimentBadge>
        )}
      </div>

      <Link href={`/analisis/${report.slug}`} className="group mt-3 block">
        <h2 className="font-serif text-[17px] font-semibold leading-snug tracking-tight group-hover:text-brand">
          {report.title}
        </h2>
        {report.subtitle && (
          <p className="mt-1 text-sm text-muted">{report.subtitle}</p>
        )}
      </Link>

      {report.summary && (
        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5a6168]">
          {report.summary}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
        {report.isFree ? (
          <a
            href={report.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            Ver PDF
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        ) : (
          <>
            <span className="font-mono text-sm font-semibold">
              {fmtPrice(report.price ?? 0, report.currency ?? "ARS")}
            </span>
            <AddToCartButton report={report} />
          </>
        )}
      </div>
    </div>
  );
}
