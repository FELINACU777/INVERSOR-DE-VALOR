import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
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
 * Tarjeta promocional para destacar los análisis recién publicados en la
 * landing. A diferencia de la versión anterior (toda la tarjeta era un solo
 * <Link>), acá el objetivo es la compra directa: precio y veredicto quedan
 * arriba de todo, y el pie tiene un botón de acción real (agregar al
 * carrito o descargar gratis), no solo un link de texto a la ficha completa.
 *
 * Por eso la tarjeta ya NO es un único <a> gigante — un <button> (el de
 * AddToCartButton) no puede ir anidado dentro de un <a> sin romper el HTML
 * y el comportamiento de click. El título es el único link a la ficha
 * completa; el pie tiene la acción de compra como elemento independiente.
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

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-positive-dim px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-positive">
            <Sparkles className="h-3 w-3" aria-hidden />
            Recién publicado
          </span>
          {report.sentiment && (
            <SentimentBadge sentiment={report.sentiment}>
              {VERDICT_LABEL[report.sentiment]}
            </SentimentBadge>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-faint">{fmtDate(report.publishedAt)}</span>
          {report.sector && (
            <span className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-faint">
              {report.sector}
            </span>
          )}
        </div>

        <Link href={`/analisis/${report.slug}`} className="group/title mt-3 block">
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

        {/* Pie con foco en compra: precio grande a la izquierda, acción
            concreta a la derecha (comprar o descargar, no solo "ver más"). */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          {report.isFree ? (
            <span className="inline-flex items-center rounded-full border border-positive/30 bg-positive-dim px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-positive">
              Gratis
            </span>
          ) : (
            <span className="font-mono text-[17px] font-semibold text-foreground">
              {fmtPrice(report.price ?? 0, report.currency ?? "ARS")}
            </span>
          )}

          {report.isFree ? (
            <a
              href={report.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[3px] bg-ink px-4 py-2.5 text-[13px] font-semibold text-background transition-colors hover:bg-brand"
            >
              Descargar PDF
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : (
            <AddToCartButton report={report} className="px-4 py-2.5 text-[13px]" />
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
