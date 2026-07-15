import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { hasPurchasedReport } from "@/lib/orders";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { PAID_BUCKET } from "@/lib/supabase/storage";

// Cuánto vive el link firmado antes de vencer. Corto a propósito: la
// protección real es que ESTA ruta chequea sesión + compra en cada click
// (no el link en sí), esto es solo para que una URL vieja copiada no
// quede funcionando indefinidamente si alguien la guarda.
const SIGNED_URL_EXPIRES_IN = 60;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `/analisis/${slug}`);
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase no está configurado." }, { status: 500 });
  }

  const { data: report, error: reportError } = await supabase
    .from("reports")
    .select("id, is_free, pdf_path")
    .eq("slug", slug)
    .maybeSingle();

  if (reportError || !report) {
    return NextResponse.json({ error: "Análisis no encontrado." }, { status: 404 });
  }

  if (report.is_free) {
    // Los gratuitos tienen su propia URL pública directa — no deberían
    // pasar por acá, pero por las dudas no filtramos nada raro.
    return NextResponse.json(
      { error: "Este análisis es gratuito, no necesita esta ruta." },
      { status: 400 }
    );
  }

  const purchased = await hasPurchasedReport(report.id);
  if (!purchased) {
    return NextResponse.json(
      { error: "No tenés una compra aprobada para este análisis." },
      { status: 403 }
    );
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Supabase no está configurado." }, { status: 500 });
  }

  const { data: signed, error: signError } = await admin.storage
    .from(PAID_BUCKET)
    .createSignedUrl(report.pdf_path, SIGNED_URL_EXPIRES_IN);

  if (signError || !signed) {
    return NextResponse.json({ error: "No se pudo generar la descarga." }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
