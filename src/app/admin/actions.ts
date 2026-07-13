"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { destroyAdminSession, isAdminSession, requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { slugify, extractHtmlTitle } from "@/lib/slug";
import type { Sentiment } from "@/lib/types";

export interface UploadState {
  error?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const SENTIMENTS: Sentiment[] = ["positive", "neutral", "negative"];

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
    return { error: "Seleccioná un archivo .html." };
  }
  if (!/\.html?$/i.test(file.name)) {
    return { error: "El archivo debe tener extensión .html." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: "El archivo supera el límite de 5 MB." };
  }

  const rawHtml = await file.text();

  const titleInput = String(formData.get("title") ?? "").trim();
  const title =
    titleInput || extractHtmlTitle(rawHtml) || file.name.replace(/\.html?$/i, "");
  const summary = String(formData.get("summary") ?? "").trim();
  const sentimentInput = String(formData.get("sentiment") ?? "");
  const sentiment = (SENTIMENTS as string[]).includes(sentimentInput)
    ? (sentimentInput as Sentiment)
    : null;

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return {
      error:
        "Supabase no está configurado: falta SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_URL) en el entorno.",
    };
  }

  const slug = await uniqueSlug(supabase, slugify(title));

  const { error } = await supabase.from("reports").insert({
    slug,
    title,
    summary,
    sentiment,
    html_content: rawHtml,
  });
  if (error) {
    return { error: `No se pudo guardar el reporte: ${error.message}` };
  }

  revalidatePath("/analisis");
  revalidatePath(`/analisis/${slug}`);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteReport(id: string): Promise<void> {
  await requireAdmin();

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  await supabase.from("reports").delete().eq("id", id);
  revalidatePath("/analisis");
  revalidatePath("/admin");
}

export async function logout(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}
