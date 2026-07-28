import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";
import { getReports } from "@/lib/reports";
import { getOrders } from "@/lib/orders";
import { getAllReviews } from "@/lib/reviews";
import { UploadForm } from "@/components/admin/upload-form";
import { ReportRow } from "@/components/admin/report-row";
import { OrderRow } from "@/components/admin/order-row";
import { ReviewRow } from "@/components/admin/review-row";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: "Panel de administración",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdmin();
  const [reports, orders, reviews] = await Promise.all([
    getReports(),
    getOrders(),
    getAllReviews(),
  ]);
  const pendingOrders = orders.filter((o) => o.status === "pendiente");
  const resolvedOrders = orders.filter((o) => o.status !== "pendiente");
  const pendingReviews = reviews.filter((r) => !r.isPublished);
  const publishedReviews = reviews.filter((r) => r.isPublished);

  return (
    <div>
      {/* Header oscuro simplificado, distinto del resto del sitio: el panel
          de admin es una herramienta interna, no una pantalla editorial. */}
      <div className="border-b border-border bg-ink">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8fa39c]">
              /admin
            </p>
            <h1 className="mt-1 font-serif text-xl font-medium text-background">
              Subir análisis
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admin/metricas"
              className="flex items-center gap-1.5 rounded-[3px] border border-white/20 px-3 py-1.5 text-sm text-background transition-colors hover:bg-white/10"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden />
              Ver métricas
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-[3px] border border-white/20 px-3 py-1.5 text-sm text-background transition-colors hover:bg-white/10"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="text-sm text-muted">
          Subí un archivo .html y aparece automáticamente en /analisis, sin
          redeploy.
        </p>

        <div className="mt-8">
          <UploadForm />
        </div>

        <div className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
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

        <div className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
            Órdenes pendientes ({pendingOrders.length})
          </h2>
          {pendingOrders.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-surface px-5 py-8 text-center text-sm text-muted">
              No hay órdenes esperando confirmación.
            </p>
          ) : (
            <ul className="space-y-3">
              {pendingOrders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </ul>
          )}
        </div>

        {resolvedOrders.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
              Historial de órdenes ({resolvedOrders.length})
            </h2>
            <ul className="space-y-3">
              {resolvedOrders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
            Reseñas pendientes ({pendingReviews.length})
          </h2>
          {pendingReviews.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-surface px-5 py-8 text-center text-sm text-muted">
              No hay reseñas esperando aprobación.
            </p>
          ) : (
            <ul className="space-y-3">
              {pendingReviews.map((review) => (
                <ReviewRow key={review.id} review={review} />
              ))}
            </ul>
          )}
        </div>

        {publishedReviews.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
              Reseñas publicadas ({publishedReviews.length})
            </h2>
            <ul className="space-y-3">
              {publishedReviews.map((review) => (
                <ReviewRow key={review.id} review={review} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
