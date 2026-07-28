import "server-only";
import { getSupabasePublicClient } from "@/lib/supabase/public";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Review } from "@/lib/types";

interface ReviewRow {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function mapRow(row: ReviewRow): Review {
  return {
    id: row.id,
    authorName: row.author_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

/**
 * Reseñas ya aprobadas, para mostrar en el home ("Lo que dicen los
 * inversores"). Vacío si Supabase no está configurado o no hay ninguna
 * aprobada todavía — la sección se banca ese caso (ver Testimonials).
 */
export async function getPublishedReviews(): Promise<Review[]> {
  const supabase = getSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select("id, author_name, rating, comment, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(9)
    .returns<ReviewRow[]>();

  if (error || !data) return [];
  return data.map(mapRow);
}

export interface AdminReview extends Review {
  isPublished: boolean;
}

/**
 * Todas las reseñas (pendientes + publicadas), para /admin. Usa la service
 * role key a propósito: RLS solo deja ver a cada usuario la suya propia o
 * las ya aprobadas, y acá necesitamos ver también las pendientes ajenas.
 */
export async function getAllReviews(): Promise<AdminReview[]> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select("id, author_name, rating, comment, created_at, is_published")
    .order("created_at", { ascending: false })
    .returns<(ReviewRow & { is_published: boolean })[]>();

  if (error || !data) return [];
  return data.map((row) => ({ ...mapRow(row), isPublished: row.is_published }));
}
