import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getReportBySlug, REPORTS } from "@/data/reports";
import { ReportHtml } from "@/components/analisis/report-html";
import { SentimentBadge } from "@/components/ui/badge";
import { Disclaimer } from "@/components/ui/disclaimer";
import { fmtDate } from "@/lib/utils";
import type { Sentiment } from "@/lib/types";

const VERDICT_LABEL: Record<Sentiment, string> = {
  positive: "Constructivo",
  neutral: "Neutral",
  negative: "Cauteloso",
};

export function generateStaticParams() {
  return REPORTS.map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) return { title: "Reporte no encontrado" };
  return { title: report.title, description: report.summary };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/analisis"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Todos los análisis
      </Link>

      <header className="mt-6 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-lg font-semibold text-brand">
            {report.ticker}
          </span>
          <span className="text-sm text-muted">{report.company}</span>
          <SentimentBadge sentiment={report.verdict}>
            {VERDICT_LABEL[report.verdict]}
          </SentimentBadge>
        </div>
        <h1 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
          {report.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          {report.summary}
        </p>
        <p className="mt-4 font-mono text-xs text-faint">
          {report.sector} · Publicado el {fmtDate(report.publishedAt)}
        </p>
      </header>

      {/* Fragmento HTML estático generado por el admin */}
      <ReportHtml html={report.html} />

      <div className="mt-10">
        <Disclaimer />
      </div>
    </article>
  );
}
