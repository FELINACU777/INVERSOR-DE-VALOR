import "server-only";

/*
 * Cliente de la Web Analytics API de Vercel (solo servidor). Consume el
 * endpoint "aggregate" agrupado por día para los últimos 30 días en un solo
 * request, y a partir de esa serie arma hoy/semana/mes — evita pedirle tres
 * veces lo mismo a la API.
 *
 * Requiere dos variables de entorno server-only (nunca NEXT_PUBLIC_, no son
 * para exponer al navegador):
 *   VERCEL_ANALYTICS_TOKEN → Account Settings → Tokens, en vercel.com
 *   VERCEL_PROJECT_ID      → Project Settings → General, en vercel.com
 *   VERCEL_TEAM_ID         → opcional, solo si el proyecto vive bajo un
 *                            Team de Vercel (no un account personal).
 *
 * Importante: Vercel Web Analytics solo recolecta datos del sitio ya
 * desplegado (producción/preview) — nunca de localhost. Hasta que no haya
 * deploy con tráfico real, esta función va a devolver ceros o null.
 */

interface DailyVisits {
  /** "YYYY-MM-DD" */
  date: string;
  pageviews: number;
  visitors: number;
}

export interface VisitsSummary {
  today: number;
  thisWeek: number;
  thisMonth: number;
  /** Últimos 30 días, para el gráfico de tendencia. */
  daily: DailyVisits[];
}

const API_BASE = "https://api.vercel.com/v1/query/web-analytics";
const WINDOW_DAYS = 30;

function toDateParam(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Devuelve null si faltan las env vars o si la API de Vercel falla —
 * /admin/metricas tiene que poder renderizarse igual, mostrando un aviso en
 * vez de romper la página.
 */
export async function getVisitsSummary(): Promise<VisitsSummary | null> {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  if (!token || !projectId) return null;

  const until = new Date();
  const since = new Date(until);
  since.setDate(since.getDate() - (WINDOW_DAYS - 1));

  const params = new URLSearchParams({
    projectId,
    since: toDateParam(since),
    until: toDateParam(until),
    by: "day",
  });
  const teamId = process.env.VERCEL_TEAM_ID;
  if (teamId) params.set("teamId", teamId);

  let payload: { data?: { timestamp: string; pageviews: number; visitors: number }[] };
  try {
    const res = await fetch(`${API_BASE}/visits/aggregate?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      // Cachea 5 minutos: no hace falta pedirle esto a Vercel en cada
      // request a /admin/metricas.
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    payload = await res.json();
  } catch {
    return null;
  }

  const daily: DailyVisits[] = (payload.data ?? []).map((row) => ({
    date: row.timestamp.slice(0, 10),
    pageviews: row.pageviews,
    visitors: row.visitors,
  }));

  const todayStr = toDateParam(until);
  const weekAgoDate = new Date(until);
  weekAgoDate.setDate(weekAgoDate.getDate() - 6);
  const weekAgoStr = toDateParam(weekAgoDate);

  const today = daily.find((d) => d.date === todayStr)?.pageviews ?? 0;
  const thisWeek = daily
    .filter((d) => d.date >= weekAgoStr)
    .reduce((sum, d) => sum + d.pageviews, 0);
  const thisMonth = daily.reduce((sum, d) => sum + d.pageviews, 0);

  return { today, thisWeek, thisMonth, daily };
}
