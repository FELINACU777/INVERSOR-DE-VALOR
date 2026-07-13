import { getSupabasePublicClient } from "@/lib/supabase/public";
import type { Report, Sentiment } from "@/lib/types";

interface ReportRow {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  sentiment: Sentiment | null;
  html_content: string;
  published_at: string;
}

function mapRow(row: ReportRow): Report {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? "",
    sentiment: row.sentiment,
    html: row.html_content,
    publishedAt: row.published_at,
  };
}

/** Lista los reportes publicados, más nuevos primero. Vacío si Supabase no está configurado. */
export async function getReports(): Promise<Report[]> {
  const supabase = getSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reports")
    .select("id, slug, title, summary, sentiment, html_content, published_at")
    .order("published_at", { ascending: false });

  if (error || !data) return [];
  return data.map(mapRow);
}

export async function getReportBySlug(slug: string): Promise<Report | null> {
  const supabase = getSupabasePublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("id, slug, title, summary, sentiment, html_content, published_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return mapRow(data);
}
