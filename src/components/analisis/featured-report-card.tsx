import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { SentimentBadge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { fmtAmount } from "@/lib/utils";
import type { Report, Sentiment } from "@/lib/types";

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

/**
 * Tarjeta promocional para destacar informes en la landing. Foco en compra
 * directa: sector y veredicto arriba, precio y CTA de compra abajo — no un
 * solo <a> gigante que solo lleva a la ficha completa (un <button>, el de
 * AddToCartButton, no puede ir anidado dentro de un <a>).
 */
export function FeaturedReportCard({ report }: { report: Report }) {
  return (
    <div className="spin-border group relative rounded-lg p-[2.5px] shadow-[0_18px_36px_rgba(47,158,117,0.22)] transition-all duration-200 hover:-translate-y-1.5">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[5px] bg-surface p-6">
        {/* Barra de acento superior: el mismo guiño de marca (terracota → teal)
            que ya aparece en el italic del H1, acá como refuerzo visual. */}
        <span
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand via-[#c96442] to-[#0d7d74]"
          aria-hidden
        />

        {/* Sector a la izquierda; a la derecha, veredicto y (si aplica)
            "Más vendido" apilados en vez de en una sola fila, para no
            competir por ancho con el sector en pantallas chicas. */}
        <div className="flex items-start justify-between gap-2">
          {report.sector ? (
            <span className="rounded-full bg-surface-raised px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-faint">
              {report.sector}
            </span>
          ) : (
            <span />
          )}
          <div className="flex flex-col items-end gap-1.5">
            {report.isBestseller && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-background">
                <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
                Más vendido
              </span>
            )}
            {report.sentiment && (
              <SentimentBadge sentiment={report.sentiment}>
                {VERDICT_LABEL[report.sentiment]}
              </SentimentBadge>
            )}
          </div>
        </div>

        <Link href={`/analisis/${report.slug}`} className="group/title mt-4 block">
          <h3 className="font-serif text-[21px] font-semibold leading-snug tracking-tight text-foreground group-hover/title:text-brand">
            {report.title}
          </h3>
        </Link>

        {report.subtitle && <p className="mt-1.5 text-sm text-muted">{report.subtitle}</p>}

        {report.summary && (
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#5a6168]">
            {report.summary}
          </p>
        )}

        {/* Pie con foco en compra: precio grande (monto + moneda por
            separado) a la izquierda, acción concreta a la derecha. */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          {report.isFree ? (
            <span className="inline-flex items-center rounded-full border border-positive/30 bg-positive-dim px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-positive">
              Gratis
            </span>
          ) : (
            <p className="font-mono">
              <span className="text-[19px] font-semibold text-foreground">
                {report.currency === "USD" ? "US$" : "$"}
                {fmtAmount(report.price ?? 0)}
              </span>{" "}
              <span className="text-[11px] font-medium uppercase tracking-wide text-faint">
                {report.currency ?? "ARS"}
              </span>
            </p>
          )}

          {report.isFree ? (
            <a
              href={report.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-[13px] font-semibold text-background transition-colors hover:bg-brand-hover"
            >
              Descargar PDF
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : (
            <AddToCartButton
              report={report}
              className="rounded-lg bg-brand px-4 py-2.5 text-[13px] hover:bg-brand-hover"
            />
          )}
        </div>

        <Link
          href={`/analisis/${report.slug}`}
          className="mt-3 inline-flex items-center gap-1 self-start text-[12.5px] font-medium text-muted transition-colors hover:text-brand"
        >
          Ver detalle del análisis
          <ArrowRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
