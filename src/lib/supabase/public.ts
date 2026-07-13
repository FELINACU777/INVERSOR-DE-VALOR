import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente de Supabase de solo lectura pública (anon key, sin cookies de
 * sesión). Se usa para listar/leer reportes en Server Components — al no
 * depender de cookies(), las páginas que lo usan siguen siendo elegibles
 * para ISR (revalidate) en vez de forzar renderizado 100% dinámico.
 */
export function getSupabasePublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, { auth: { persistSession: false } });
}
