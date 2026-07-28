"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { destroyAdminSession, isAdminSession, requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildPdfPath, deleteReportPdf, uploadReportPdf } from "@/lib/supabase/storage";
import { slugify } from "@/lib/slug";
import type { Currency, Sentiment } from "@/lib/types";

export interface UploadState {
  error?: string;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const SENTIMENTS: Sentiment[] = ["positive", "neutral", "negative"];
const CURRENCIES: Currency[] = ["ARS", "USD"];

async function uniqueSlug(
  supabase: ReturnType<typeof getSupabaseAdminClient>,
  base: string
): Promise<string> {
  if (!supabase) return base;
  let candidate = base || "reporte";
  let attempt = 1;
  while (true) {
    const { data } = await supabase
      .from("reports")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data) return candidate;
    attempt += 1;
    candidate = `${base}-${attempt}`;
  }
}

export async function uploadReport(
  _prevState: UploadState | undefined,
  formData: FormData
): Promise<UploadState> {
  if (!(await isAdminSession())) redirect("/admin/login");

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Seleccioná un archivo .pdf." };
  }
  if (!/\.pdf$/i.test(file.name) || file.type !== "application/pdf") {
    return { error: "El archivo debe ser un PDF." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: "El archivo supera el límite de 20 MB." };
  }

  const title = String(formData.get("title") ?? "").trim();
  if (!title) {
    return { error: "El título es obligatorio." };
  }
  const subtitle = String(formData.get("subtitle") ?? "").trim();
  const sector = String(formData.get("sector") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const sentimentInput = String(formData.get("sentiment") ?? "");
  const sentiment = (SENTIMENTS as string[]).includes(sentimentInput)
    ? (sentimentInput as Sentiment)
    : null;

  const isFree = formData.get("pricing") !== "paid";
  let price: number | null = null;
  let currency: Currency | null = null;
  if (!isFree) {
    const priceInput = Number(formData.get("price"));
    if (!Number.isFinite(priceInput) || priceInput <= 0) {
      return { error: "Ingresá un precio válido para un análisis pago." };
    }
    price = priceInput;
    const currencyInput = String(formData.get("currency") ?? "");
    currency = (CURRENCIES as string[]).includes(currencyInput)
      ? (currencyInput as Currency)
      : "ARS";
  }
  const isBestseller = formData.get("bestseller") === "on";

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return {
      error:
        "Supabase no está configurado: falta SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_URL) en el entorno.",
    };
  }

  const slug = await uniqueSlug(supabase, slugify(title));
  const pdfPath = buildPdfPath(slug);

  const uploadError = await uploadReportPdf(supabase, file, pdfPath, isFree);
  if (uploadError) {
    return { error: `No se pudo subir el PDF: ${uploadError}` };
  }

  // Como mucho un reporte tiene is_bestseller = true a la vez: si este viene
  // marcado, primero se lo sacamos a todos los demás (ver también
  // setBestseller, más abajo, que hace lo mismo para un reporte ya
  // existente).
  if (isBestseller) {
    await supabase.from("reports").update({ is_bestseller: false }).eq("is_bestseller", true);
  }

  const { error } = await supabase.from("reports").insert({
    slug,
    title,
    subtitle,
    summary,
    sector,
    sentiment,
    is_free: isFree,
    is_bestseller: isBestseller,
    price,
    currency,
    pdf_path: pdfPath,
  });
  if (error) {
    // El archivo ya se subió: si la fila falla, no lo dejamos huérfano en Storage.
    await deleteReportPdf(supabase, pdfPath, isFree);
    return { error: `No se pudo guardar el reporte: ${error.message}` };
  }

  revalidatePath("/analisis");
  revalidatePath(`/analisis/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function deleteReport(id: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  const { data: report } = await supabase
    .from("reports")
    .select("pdf_path, is_free")
    .eq("id", id)
    .maybeSingle();

  await supabase.from("reports").delete().eq("id", id);
  if (report) {
    await deleteReportPdf(supabase, report.pdf_path, report.is_free);
  }

  revalidatePath("/analisis");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function logout(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

/**
 * Aprobar/rechazar es sobre la orden completa (no ítem por ítem): una orden
 * = una sola transferencia que vos verificaste a mano en tu banco. Al
 * aprobar, todos los análisis de esa orden quedan desbloqueados para el
 * comprador (ver Etapa 5, /api/reports/[slug]/download, que va a chequear
 * este status).
 */
export async function approveOrder(orderId: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  await supabase
    .from("orders")
    .update({ status: "pagada", approved_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "pendiente"); // no reabre una orden ya resuelta por error de doble click

  revalidatePath("/admin");
}

export async function rejectOrder(orderId: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  await supabase
    .from("orders")
    .update({ status: "rechazada" })
    .eq("id", orderId)
    .eq("status", "pendiente");

  revalidatePath("/admin");
}

/**
 * Marca (o desmarca) un reporte como "Más vendido" en el home. Exclusivo:
 * al marcar uno, se les saca el flag a todos los demás primero, así nunca
 * hay dos reportes mostrando el mismo badge a la vez.
 */
export async function setBestseller(reportId: string, value: boolean): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  if (value) {
    await supabase.from("reports").update({ is_bestseller: false }).eq("is_bestseller", true);
  }
  await supabase.from("reports").update({ is_bestseller: value }).eq("id", reportId);

  revalidatePath("/admin");
  revalidatePath("/");
}

/**
 * Aprueba una reseña pendiente: pasa a is_published = true y queda visible
 * en el home ("Lo que dicen los inversores"). revalidatePath("/") porque
 * ahí es donde se muestra, no en /admin.
 */
export async function approveReview(reviewId: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  await supabase
    .from("reviews")
    .update({ is_published: true, published_at: new Date().toISOString() })
    .eq("id", reviewId);

  revalidatePath("/admin");
  revalidatePath("/");
}

/**
 * Elimina una reseña (rechazo de una pendiente, o baja de una ya
 * publicada). No hay "estado rechazada" como en orders: acá no tiene
 * sentido conservar el historial de reseñas descartadas.
 */
export async function deleteReview(reviewId: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  await supabase.from("reviews").delete().eq("id", reviewId);

  revalidatePath("/admin");
  revalidatePath("/");
}
