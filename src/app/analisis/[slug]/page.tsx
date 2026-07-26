import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Download, Lock } from "lucide-react";
import { getReportBySlug } from "@/lib/reports";
import { hasPurchasedReport } from "@/lib/orders";
import { SentimentBadge } from "@/components/ui/badge";
import { Disclaimer } from "@/components/ui/disclaimer";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { fmtDate, fmtPrice } from "@/lib/utils";
import type { Sentiment } from "@/lib/types";

// `revalidate` queda sin efecto para los análisis pagos: hasPurchasedReport()
// lee la sesión (cookies()), así que esta página se renderiza dinámica por
// request para poder mostrar el estado de compra de cada usuario. Es un
// tradeoff a propósito, acotado a esta única ruta (ver nota en layout.tsx).
export const revalidate = 60;

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const report = await getReportBySlug(slug);
  if (!report) return { title: "Reporte no encontrado" };
  return { title: report.title, description: report.summary || undefined };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = await getReportBySlug(slug);
  if (!report) notFound();

  const purchased = !report.isFree && (await hasPurchasedReport(report.id));

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/analisis"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Todos los análisis
      </Link>

      <header className="mt-6 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-faint">
            {fmtDate(report.publishedAt)}
          </span>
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
        <h1 className="mt-3 font-serif text-2xl font-medium leading-tight tracking-tight sm:text-[32px]">
          {report.title}
        </h1>
        {report.subtitle && (
          <p className="mt-2 text-base text-muted">{report.subtitle}</p>
        )}
        {report.summary && (
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            {report.summary}
          </p>
        )}
      </header>

      <Link
        href="/analisis/metodologia"
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-brand"
      >
        <BookOpen className="h-3.5 w-3.5" aria-hidden />
        ¿No sabés cómo leer este informe? Ver guía
      </Link>

      <div className="mt-8">
        {report.isFree ? (
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-raised px-4 py-2.5">
              <span className="font-mono text-xs text-faint">{report.title}.pdf</span>
              <a
                href={report.pdfUrl}
                download
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Descargar
              </a>
            </div>
            {/* El navegador renderiza el PDF nativamente adentro del iframe: no
                hace falta ninguna librería de lectura de PDF (ej. pdf.js). */}
            <iframe
              src={report.pdfUrl}
              title={report.title}
              className="h-[80vh] w-full"
              style={{ border: "none" }}
            />
          </div>
        ) : purchased ? (
          <div className="overflow-hidden rounded-lg border border-border">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-raised px-4 py-2.5">
              <span className="font-mono text-xs text-faint">{report.title}.pdf</span>
              <a
                href={`/api/reports/${report.slug}/download`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Descargar
              </a>
            </div>
            {/* La ruta valida sesión + compra aprobada antes de redirigir al
                PDF real (ver /api/reports/[slug]/download): el iframe la
                puede usar como src igual que el bucket público de gratuitos. */}
            <iframe
              src={`/api/reports/${report.slug}/download`}
              title={report.title}
              className="h-[80vh] w-full"
              style={{ border: "none" }}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-16 text-center">
            <Lock className="h-7 w-7 text-faint" aria-hidden />
            <p className="font-mono text-sm font-semibold">
              {fmtPrice(report.price ?? 0, report.currency ?? "ARS")}
            </p>
            <p className="max-w-sm text-sm text-muted">
              Este análisis es de pago. Agregalo al carrito para comprarlo.
            </p>
            <AddToCartButton report={report} className="mt-2" />
          </div>
        )}
      </div>

      <div className="mt-10">
        <Disclaimer />
      </div>
    </article>
  );
}
