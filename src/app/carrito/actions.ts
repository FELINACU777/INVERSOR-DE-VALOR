"use server";

import { requireUser } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

// Tu número de WhatsApp para coordinar el pago por transferencia. Si en
// algún momento lo cambiás, solo hay que tocarlo acá.
const WHATSAPP_NUMBER = "5493813538757";

export interface CheckoutState {
  error?: string;
  whatsappUrl?: string;
}

/**
 * Crea una orden (+ sus order_items) a partir de los análisis que el
 * comprador tiene en el carrito, y devuelve el link de WhatsApp ya armado
 * con el número de orden y el total para que el cliente redirija ahí.
 *
 * Importante: nunca confiamos en el precio que venga del carrito del
 * navegador (localStorage, editable por el usuario) — acá se vuelve a leer
 * cada reporte desde la base y se usa ESE precio, no el que mandó el
 * cliente. Así evitamos que alguien arme una orden con un precio inventado.
 */
export async function checkout(reportIds: string[]): Promise<CheckoutState> {
  const uniqueIds = Array.from(new Set(reportIds));
  if (uniqueIds.length === 0) {
    return { error: "Tu carrito está vacío." };
  }

  // Si no hay sesión, esto redirige a /login?next=/carrito y no vuelve acá.
  const user = await requireUser("/carrito");

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return {
      error:
        "Supabase no está configurado: falta NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { data: reports, error: reportsError } = await supabase
    .from("reports")
    .select("id, title, price, currency, is_free")
    .in("id", uniqueIds);

  if (reportsError) {
    return { error: "No se pudieron validar los análisis del carrito." };
  }

  const paidReports = (reports ?? []).filter(
    (r): r is typeof r & { price: number; currency: string } =>
      !r.is_free && r.price != null && !!r.currency
  );

  if (paidReports.length === 0) {
    return { error: "Ninguno de los análisis del carrito está disponible para comprar." };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ user_id: user.id, buyer_email: user.email ?? "" })
    .select("id, order_number")
    .single();

  if (orderError || !order) {
    return { error: "No se pudo crear la orden. Probá de nuevo en unos segundos." };
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    paidReports.map((r) => ({
      order_id: order.id,
      report_id: r.id,
      price: r.price,
      currency: r.currency,
    }))
  );

  if (itemsError) {
    return { error: "No se pudo guardar el detalle de la orden." };
  }

  const totalsByCurrency = new Map<string, number>();
  for (const r of paidReports) {
    totalsByCurrency.set(r.currency, (totalsByCurrency.get(r.currency) ?? 0) + Number(r.price));
  }
  const totalsText = Array.from(totalsByCurrency.entries())
    .map(([currency, total]) => `${currency} ${total.toLocaleString("es-AR")}`)
    .join(" + ");

  const itemsText = paidReports.map((r) => `• ${r.title}`).join("\n");
  const message = [
    "Hola, quiero mi análisis fundamental, espero datos para hacer transferencia.",
    itemsText,
    `Orden: ${order.order_number}`,
    `Total: ${totalsText}`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return { whatsappUrl };
}
