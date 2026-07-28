import { getSupabasePublicClient } from "@/lib/supabase/public";
import { publicPdfUrl } from "@/lib/supabase/storage";
import type { Currency, Report, Sentiment } from "@/lib/types";

interface ReportRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  summary: string | null;
  sector: string | null;
  sentiment: Sentiment | null;
  is_free: boolean;
  is_bestseller: boolean;
  price: number | null;
  currency: Currency | null;
  pdf_path: string;
  published_at: string;
}

const SELECT_COLUMNS =
  "id, slug, title, subtitle, summary, sector, sentiment, is_free, is_bestseller, price, currency, pdf_path, published_at";

function mapRow(row: ReportRow): Report {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    summary: row.summary ?? "",
    sector: row.sector ?? "",
    sentiment: row.sentiment,
    isFree: row.is_free,
    isBestseller: row.is_bestseller,
    price: row.price,
    currency: row.currency,
    pdfPath: row.pdf_path,
    // Los pagos no resuelven URL todavía: no hay forma de verificar compra
    // sin pasarela de pago. Ver components/analisis/report-card.tsx.
    pdfUrl: row.is_free ? publicPdfUrl(row.pdf_path) : "",
    publishedAt: row.published_at,
  };
}

/** Lista los reportes publicados, más nuevos primero. Vacío si Supabase no está configurado. */
export async function getReports(): Promise<Report[]> {
  const supabase = getSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reports")
    .select(SELECT_COLUMNS)
    .order("published_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapRow);
}

export async function getReportBySlug(slug: string): Promise<Report | null> {
  const supabase = getSupabasePublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reports")
    .select(SELECT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return mapRow(data);
}
