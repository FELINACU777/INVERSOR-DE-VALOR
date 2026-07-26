import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, FileX } from "lucide-react";
import { getReports } from "@/lib/reports";
import { SectionHeader } from "@/components/ui/section-header";
import { ReportCard } from "@/components/analisis/report-card";

export const metadata: Metadata = {
  title: "Análisis fundamentales",
  description:
    "Reportes de análisis fundamental con múltiplos y conclusiones claras.",
};

export const revalidate = 60;

export default async function AnalisisPage() {
  const reports = await getReports();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Análisis fundamentales"
        title="Reportes de empresas, sin la jerga"
        description="Cada reporte resume la tesis, los múltiplos clave y los riesgos en un formato pensado para leerse en minutos."
      />

      <Link
        href="/analisis/metodologia"
        className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm transition-colors hover:border-brand/40 hover:bg-surface-raised"
      >
        <BookOpen className="h-4 w-4 shrink-0 text-brand" aria-hidden />
        <span>
          <span className="font-medium text-foreground">¿Primera vez viendo un análisis?</span>{" "}
          <span className="text-muted">Guía de cómo leer e interpretar un informe →</span>
        </span>
      </Link>

      {reports.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <FileX className="h-8 w-8 text-faint" aria-hidden />
          <p className="text-sm text-muted">
            Todavía no hay reportes publicados. El admin puede subir el primero
            desde <span className="font-mono text-faint">/admin</span>.
          </p>
        </div>
      ) : (
        // Un solo listado, más nuevo primero (ya viene ordenado de
        // getReports()): cada análisis nuevo se agrega debajo del anterior,
        // sea gratis o pago.
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {reports.map((report) => (
            <ReportCard key={report.slug} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}
