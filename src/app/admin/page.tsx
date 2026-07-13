import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";
import { getReports } from "@/lib/reports";
import { UploadForm } from "@/components/admin/upload-form";
import { ReportRow } from "@/components/admin/report-row";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Panel de administración",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdmin();
  const reports = await getReports();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <SectionHeader
          kicker="Panel de administración"
          title="Subir análisis"
          description="Subí un archivo .html y aparece automáticamente en /analisis, sin redeploy."
        />
        <form action={logout}>
          <button
            type="submit"
            className="shrink-0 rounded border border-border-strong px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            Cerrar sesión
          </button>
        </form>
      </div>

      <div className="mt-8">
        <UploadForm />
      </div>

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Reportes publicados ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-surface px-5 py-8 text-center text-sm text-muted">
            Todavía no subiste ningún reporte.
          </p>
        ) : (
          <ul className="space-y-2">
            {reports.map((report) => (
              <ReportRow key={report.id} report={report} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
