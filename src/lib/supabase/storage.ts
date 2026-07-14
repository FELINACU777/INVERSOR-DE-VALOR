import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/*
 * Buckets de Storage para los PDFs de /analisis.
 *
 * reports-free: público. La URL se arma directo con la fórmula estándar de
 *   Supabase Storage (sin pedirle nada al servidor) — correcto para
 *   contenido gratuito.
 * reports-paid: privado desde el día uno, aunque hoy (sin pasarela de pago)
 *   no exista todavía una forma de generar la URL firmada que daría acceso.
 *   Así, cuando se sume el cobro real, los PDFs pagos que subas ahora ya
 *   están correctamente protegidos.
 */
export const FREE_BUCKET = "reports-free";
export const PAID_BUCKET = "reports-paid";

/** Arma la URL pública de un archivo del bucket gratuito. */
export function publicPdfUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || !path) return "";
  return `${base}/storage/v1/object/public/${FREE_BUCKET}/${path}`;
}

/** Ruta única dentro del bucket: 2026/07/slug-timestamp.pdf */
export function buildPdfPath(slug: string): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  return `${yyyy}/${mm}/${slug}-${now.getTime()}.pdf`;
}

/**
 * Sube el PDF al bucket que corresponda según isFree. Devuelve el mensaje
 * de error de Supabase si algo falla, o null si salió bien.
 */
export async function uploadReportPdf(
  supabase: SupabaseClient,
  file: File,
  path: string,
  isFree: boolean
): Promise<string | null> {
  const bucket = isFree ? FREE_BUCKET : PAID_BUCKET;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: "application/pdf",
    upsert: false,
  });
  return error?.message ?? null;
}

/** Borra el PDF del bucket que corresponda (al eliminar un reporte desde /admin). */
export async function deleteReportPdf(
  supabase: SupabaseClient,
  path: string,
  isFree: boolean
): Promise<void> {
  if (!path) return;
  const bucket = isFree ? FREE_BUCKET : PAID_BUCKET;
  await supabase.storage.from(bucket).remove([path]);
}
