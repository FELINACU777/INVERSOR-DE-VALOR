import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { MetricCard } from "@/components/admin/metric-card";
import { VisitsChart } from "@/components/admin/visits-chart";
import { BreakdownList } from "@/components/admin/breakdown-list";
import { getVisitsSummary } from "@/lib/vercel-analytics";
import { getUserMetrics, getOrderMetrics, getCatalogMetrics } from "@/lib/metrics";
import { fmtPrice } from "@/lib/utils";
import type { Currency } from "@/lib/types";

// Nunca indexable ni cacheable estáticamente: son datos internos que
// cambian todo el tiempo y solo puede verlos un admin logueado.
export const metadata: Metadata = {
  title: "Métricas",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const INVESTOR_LABELS: Record<string, string> = {
  novato: "Novato",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
  sinEspecificar: "Sin especificar",
};

const REFERRAL_LABELS: Record<string, string> = {
  redes: "Redes sociales",
  recomendacion: "Recomendación",
  busqueda: "Búsqueda",
  otro: "Otro",
  sinEspecificar: "Sin especificar",
};

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  pagada: "Pagada",
  rechazada: "Rechazada",
};

export default async function AdminMetricasPage() {
  // Mismo gate que /admin: si no hay sesión de admin válida, redirige a
  // /admin/login. Se repite acá (no en un layout compartido) a propósito —
  // ver la nota en el mensaje al usuario sobre por qué evitamos un layout
  // único para todo /admin.
  await requireAdmin();

  const [visits, users, orders, catalog] = await Promise.all([
    getVisitsSummary(),
    getUserMetrics(),
    getOrderMetrics(),
    getCatalogMetrics(),
  ]);

  const revenueEntries = Object.entries(orders.revenueByCurrency) as [Currency, number][];
  const revenueText =
    revenueEntries.length > 0
      ? revenueEntries.map(([currency, total]) => fmtPrice(total ?? 0, currency)).join(" + ")
      : "—";

  return (
    <div>
      {/* Header oscuro simplificado, igual que /admin: el panel de admin es
          una herramienta interna, no una pantalla editorial. */}
      <div className="border-b border-border bg-ink">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8fa39c]">
              /admin/metricas
            </p>
            <h1 className="mt-1 font-serif text-xl font-medium text-background">Métricas</h1>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="shrink-0 rounded-[3px] border border-white/20 px-3 py-1.5 text-sm text-background transition-colors hover:bg-white/10"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
        <AdminNav />
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* ── Tráfico ─────────────────────────────────────────────────── */}
        <section>
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">Tráfico</h2>
          {visits ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricCard label="Visitas hoy" value={visits.today} />
                <MetricCard label="Esta semana" value={visits.thisWeek} />
                <MetricCard label="Este mes" value={visits.thisMonth} />
              </div>
              <div className="mt-4 rounded-lg border border-border bg-surface p-5">
                <VisitsChart daily={visits.daily} />
              </div>
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-border bg-surface px-5 py-8 text-center text-sm leading-relaxed text-muted">
              Todavía no hay datos de Vercel Analytics. Revisá que{" "}
              <code className="font-mono text-xs">VERCEL_ANALYTICS_TOKEN</code> y{" "}
              <code className="font-mono text-xs">VERCEL_PROJECT_ID</code> estén configurados, que
              Web Analytics esté habilitado en el proyecto de Vercel, y que el sitio ya esté
              desplegado con tráfico real — localhost nunca genera datos acá.
            </p>
          )}
        </section>

        {/* ── Usuarios ────────────────────────────────────────────────── */}
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">Usuarios</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <MetricCard label="Total registrados" value={users.total} />
            <MetricCard label="Nuevos hoy" value={users.newToday} />
            <MetricCard label="Nuevos esta semana" value={users.newThisWeek} />
            <MetricCard label="Nuevos este mes" value={users.newThisMonth} />
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-medium text-muted">Consentimiento de marketing</h3>
              <BreakdownList
                items={[
                  { label: "Autorizan", value: users.marketingConsentYes },
                  { label: "No autorizan", value: users.marketingConsentNo },
                ]}
              />
            </div>
            <div className="rounded-lg border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-medium text-muted">Nivel como inversor</h3>
              <BreakdownList
                items={Object.entries(users.byInvestorLevel).map(([key, value]) => ({
                  label: INVESTOR_LABELS[key] ?? key,
                  value,
                }))}
              />
            </div>
            <div className="rounded-lg border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-medium text-muted">Cómo nos conocieron</h3>
              <BreakdownList
                items={Object.entries(users.byReferralSource).map(([key, value]) => ({
                  label: REFERRAL_LABELS[key] ?? key,
                  value,
                }))}
              />
            </div>
          </div>
        </section>

        {/* ── Ventas ──────────────────────────────────────────────────── */}
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">Ventas</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-surface p-5">
              <h3 className="mb-3 text-sm font-medium text-muted">Órdenes por estado</h3>
              <BreakdownList
                items={Object.entries(orders.byStatus).map(([key, value]) => ({
                  label: STATUS_LABELS[key] ?? key,
                  value,
                }))}
              />
            </div>
            <MetricCard
              label="Ingresos confirmados"
              value={revenueText}
              hint="Suma de órdenes en estado “pagada”"
            />
          </div>
        </section>

        {/* ── Catálogo ────────────────────────────────────────────────── */}
        <section className="mt-12">
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">Catálogo</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard label="Análisis publicados" value={catalog.total} />
            <MetricCard label="Gratuitos" value={catalog.free} />
            <MetricCard label="Pagos" value={catalog.paid} />
          </div>
        </section>
      </div>
    </div>
  );
}
