"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface ReviewFormState {
  error?: string;
  success?: boolean;
}

const MAX_COMMENT_LENGTH = 500;

/**
 * Guarda la reseña del usuario logueado (home: "Lo que dicen los
 * inversores"). Nace sin publicar (is_published = false por default en la
 * base) — /admin la aprueba antes de que aparezca en el sitio.
 *
 * Validación server-side siempre, aunque el formulario ya valide del lado
 * del cliente: nunca hay que confiar en lo que mande el navegador.
 */
export async function submitReview(
  _prevState: ReviewFormState | undefined,
  formData: FormData
): Promise<ReviewFormState> {
  // Si no hay sesión, esto redirige a /login?next=/ y no vuelve acá.
  const user = await requireUser("/");

  const ratingRaw = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim();

  if (!Number.isInteger(ratingRaw) || ratingRaw < 1 || ratingRaw > 5) {
    return { error: "Elegí una calificación de 1 a 5 estrellas." };
  }
  if (!comment) {
    return { error: "Escribí un comentario antes de enviar." };
  }
  if (comment.length > MAX_COMMENT_LENGTH) {
    return { error: `El comentario no puede superar los ${MAX_COMMENT_LENGTH} caracteres.` };
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return {
      error:
        "Supabase no está configurado: falta NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  // Nombre corto tomado del metadata de la sesión (mismo dato que ya viaja
  // en el signup, ver SignupForm) — evita depender de un join contra
  // profiles, que por RLS no es legible para otros usuarios.
  const firstName = String(user.user_metadata?.first_name ?? "").trim();
  const lastInitial = String(user.user_metadata?.last_name ?? "").trim().charAt(0);
  const authorName = firstName
    ? `${firstName}${lastInitial ? ` ${lastInitial}.` : ""}`
    : "Inversor verificado";

  const { error } = await supabase.from("reviews").insert({
    user_id: user.id,
    author_name: authorName,
    rating: ratingRaw,
    comment,
  });

  if (error) {
    // Unique violation (reviews_user_id_unique_idx): ya había dejado una.
    if (error.code === "23505") {
      return { error: "Ya enviaste tu reseña anteriormente. ¡Gracias por compartirla!" };
    }
    return { error: "No se pudo guardar tu reseña. Probá de nuevo en unos segundos." };
  }

  revalidatePath("/");
  return { success: true };
}
