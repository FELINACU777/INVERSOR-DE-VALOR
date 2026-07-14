import type { Metadata } from "next";
import { FileX } from "lucide-react";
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
