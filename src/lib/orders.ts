import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Currency, OrderStatus } from "@/lib/types";

export interface AdminOrderItem {
  reportId: string;
  reportTitle: string;
  price: number;
  currency: Currency;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  buyerEmail: string;
  /** Nombre completo del comprador. "" si por algún motivo no tiene perfil
   * (ej. se registró antes de que existiera esta tabla — ver nota en
   * supabase/schema.sql). */
  buyerName: string;
  /** Teléfono cargado en el registro, tal cual lo escribió el comprador. */
  buyerPhone: string;
  createdAt: string;
  approvedAt: string | null;
  items: AdminOrderItem[];
}

interface OrderRow {
  id: string;
  order_number: string;
  status: OrderStatus;
  buyer_email: string;
  user_id: string;
  created_at: string;
  approved_at: string | null;
  order_items: {
    report_id: string;
    price: number;
    currency: Currency;
    reports: { title: string } | null;
  }[];
}

interface ProfileRow {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
}

/**
 * Lista todas las órdenes con sus ítems, para /admin. Usa la service role
 * key a propósito: RLS solo deja ver a cada usuario sus propias órdenes, y
 * acá necesitamos ver las de todos. Nunca importar este módulo fuera de
 * páginas/acciones ya protegidas por requireAdmin().
 */
export async function getOrders(): Promise<AdminOrder[]> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, buyer_email, user_id, created_at, approved_at, order_items(report_id, price, currency, reports(title))"
    )
    .order("created_at", { ascending: false })
    .returns<OrderRow[]>();

  if (error || !data) return [];

  // Segunda consulta en vez de "embedear" profiles en el select de arriba:
  // orders.user_id apunta a auth.users, no a public.profiles, así que
  // PostgREST no puede resolver el join automático entre ambas. Es una
  // query más, pero simple y explícita — evita forzar una segunda foreign
  // key artificial solo para habilitar el embed.
  const userIds = Array.from(new Set(data.map((row) => row.user_id)));
  const profileById = new Map<string, ProfileRow>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, phone")
      .in("id", userIds)
      .returns<ProfileRow[]>();
    for (const p of profiles ?? []) profileById.set(p.id, p);
  }

  return data.map((row) => {
    const profile = profileById.get(row.user_id);
    return {
      id: row.id,
      orderNumber: row.order_number,
      status: row.status,
      buyerEmail: row.buyer_email,
      buyerName: profile ? `${profile.first_name} ${profile.last_name}`.trim() : "",
      buyerPhone: profile?.phone ?? "",
      createdAt: row.created_at,
      approvedAt: row.approved_at,
      items: (row.order_items ?? []).map((item) => ({
        reportId: item.report_id,
        reportTitle: item.reports?.title ?? "(análisis eliminado)",
        price: item.price,
        currency: item.currency,
      })),
    };
  });
}

/**
 * ¿El usuario de la sesión actual ya tiene una compra aprobada de este
 * reporte? A propósito usa el cliente normal (con RLS), no el de admin: la
 * policy de order_items ya garantiza que un usuario nunca puede ver ítems
 * de la orden de otra persona, así que esta función no puede filtrar mal
 * aunque haya un bug en el resto del código — la base misma lo impide.
 */
export async function hasPurchasedReport(reportId: string): Promise<boolean> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return false;

  const { data } = await supabase
    .from("order_items")
    .select("id, orders!inner(status)")
    .eq("report_id", reportId)
    .eq("orders.status", "pagada")
    .limit(1)
    .maybeSingle();

  return !!data;
}
