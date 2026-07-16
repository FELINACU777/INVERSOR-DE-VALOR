import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Currency, OrderStatus } from "@/lib/types";

/*
 * Métricas para /admin/metricas calculadas a partir de las tablas que ya
 * existen (profiles, orders, order_items, reports). Nada de esto necesita
 * una tabla ni una vista nueva: son pocas filas, así que agregamos en JS
 * después de traerlas — mismo criterio que ya usa getOrders() en
 * src/lib/orders.ts para los totales por moneda.
 */

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export interface UserMetrics {
  total: number;
  newToday: number;
  newThisWeek: number;
  newThisMonth: number;
  marketingConsentYes: number;
  marketingConsentNo: number;
  /** Cuenta por nivel declarado; "sinEspecificar" son los que dejaron el select vacío. */
  byInvestorLevel: Record<"novato" | "intermedio" | "avanzado" | "sinEspecificar", number>;
  byReferralSource: Record<
    "redes" | "recomendacion" | "busqueda" | "otro" | "sinEspecificar",
    number
  >;
}

/** Devuelve todo en cero si Supabase no está configurado, para que la página no rompa. */
const EMPTY_USER_METRICS: UserMetrics = {
  total: 0,
  newToday: 0,
  newThisWeek: 0,
  newThisMonth: 0,
  marketingConsentYes: 0,
  marketingConsentNo: 0,
  byInvestorLevel: { novato: 0, intermedio: 0, avanzado: 0, sinEspecificar: 0 },
  byReferralSource: {
    redes: 0,
    recomendacion: 0,
    busqueda: 0,
    otro: 0,
    sinEspecificar: 0,
  },
};

export async function getUserMetrics(): Promise<UserMetrics> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return EMPTY_USER_METRICS;

  const { data, error } = await supabase
    .from("profiles")
    .select("created_at, marketing_consent, investor_level, referral_source");

  if (error || !data) return EMPTY_USER_METRICS;

  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const metrics: UserMetrics = {
    total: data.length,
    newToday: 0,
    newThisWeek: 0,
    newThisMonth: 0,
    marketingConsentYes: 0,
    marketingConsentNo: 0,
    byInvestorLevel: { novato: 0, intermedio: 0, avanzado: 0, sinEspecificar: 0 },
    byReferralSource: {
      redes: 0,
      recomendacion: 0,
      busqueda: 0,
      otro: 0,
      sinEspecificar: 0,
    },
  };

  for (const row of data) {
    const createdAt = new Date(row.created_at);
    if (createdAt >= todayStart) metrics.newToday += 1;
    if (createdAt >= weekStart) metrics.newThisWeek += 1;
    if (createdAt >= monthStart) metrics.newThisMonth += 1;

    if (row.marketing_consent) metrics.marketingConsentYes += 1;
    else metrics.marketingConsentNo += 1;

    const level = (row.investor_level ?? "sinEspecificar") as keyof UserMetrics["byInvestorLevel"];
    metrics.byInvestorLevel[level in metrics.byInvestorLevel ? level : "sinEspecificar"] += 1;

    const source = (row.referral_source ??
      "sinEspecificar") as keyof UserMetrics["byReferralSource"];
    metrics.byReferralSource[source in metrics.byReferralSource ? source : "sinEspecificar"] += 1;
  }

  return metrics;
}

export interface OrderMetrics {
  byStatus: Record<OrderStatus, number>;
  revenueByCurrency: Partial<Record<Currency, number>>;
}

const EMPTY_ORDER_METRICS: OrderMetrics = {
  byStatus: { pendiente: 0, pagada: 0, rechazada: 0 },
  revenueByCurrency: {},
};

/** Ingresos = suma de order_items de órdenes con status "pagada" (transferencia ya confirmada). */
export async function getOrderMetrics(): Promise<OrderMetrics> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return EMPTY_ORDER_METRICS;

  const { data, error } = await supabase
    .from("orders")
    .select("status, order_items(price, currency)")
    .returns<{ status: OrderStatus; order_items: { price: number; currency: Currency }[] }[]>();

  if (error || !data) return EMPTY_ORDER_METRICS;

  const metrics: OrderMetrics = {
    byStatus: { pendiente: 0, pagada: 0, rechazada: 0 },
    revenueByCurrency: {},
  };

  for (const order of data) {
    metrics.byStatus[order.status] += 1;
    if (order.status !== "pagada") continue;
    for (const item of order.order_items ?? []) {
      metrics.revenueByCurrency[item.currency] =
        (metrics.revenueByCurrency[item.currency] ?? 0) + Number(item.price);
    }
  }

  return metrics;
}

export interface CatalogMetrics {
  total: number;
  free: number;
  paid: number;
}

/** Cantidad de análisis publicados, gratis vs. pagos. */
export async function getCatalogMetrics(): Promise<CatalogMetrics> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { total: 0, free: 0, paid: 0 };

  const { data, error } = await supabase.from("reports").select("is_free");
  if (error || !data) return { total: 0, free: 0, paid: 0 };

  const free = data.filter((r) => r.is_free).length;
  return { total: data.length, free, paid: data.length - free };
}
