import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Devuelve el usuario logueado (sesión de Supabase Auth) o null si no hay
 * sesión activa o Supabase todavía no está configurado. Para usar en
 * Server Components/actions donde el login es opcional (ej. navbar).
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Llamar al inicio de cualquier página/acción que requiera un usuario
 * logueado (comprar, ver "mis compras", descargar un reporte pago, etc.).
 * Si no hay sesión, redirige a /login pasando la URL de origen en `next`
 * para volver ahí después de iniciar sesión.
 */
export async function requireUser(redirectTo?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    const next = redirectTo ? `?next=${encodeURIComponent(redirectTo)}` : "";
    redirect(`/login${next}`);
  }
  return user;
}
