/*
 * Integrador de noticias financieras vía RSS (solo servidor).
 *
 * Consume en paralelo feeds de medios argentinos, todos en español y de
 * acceso gratuito (sin paywall) — se sacaron a propósito las fuentes en
 * inglés (Financial Times, CNBC, MarketWatch, Yahoo Finance) y las que
 * mezclan contenido para suscriptores (ej. El Economista de España, que
 * marca notas como "Exclusivo suscriptores" dentro del mismo feed general).
 * Tolera caídas individuales (Promise.allSettled) y devuelve una lista
 * unificada ordenada por fecha.
 */

import Parser from "rss-parser";
import type { NewsItem } from "@/lib/types";

interface FeedSource {
  name: string;
  url: string;
}

const FEEDS: FeedSource[] = [
  { name: "Ámbito Financiero", url: "https://www.ambito.com/rss/pages/economia.xml" },
  {
    name: "Infobae Economía",
    url: "https://www.infobae.com/arc/outboundfeeds/rss/category/economia?outputType=xml",
  },
  { name: "iProfesional", url: "https://www.iprofesional.com/rss/economia" },
  { name: "Perfil", url: "https://www.perfil.com/feed/economia" },
];

/** Máximo de ítems por fuente y del feed combinado. */
const MAX_PER_SOURCE = 5;
const MAX_TOTAL = 18;

const parser = new Parser({
  timeout: 8000,
  headers: { "User-Agent": "inversiondevalor/1.0 (news aggregator)" },
});

/** Limpia HTML y recorta el extracto a un largo escaneable. */
function toExcerpt(raw: string | undefined, maxLen = 180): string {
  if (!raw) return "";
  const text = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLen ? `${text.slice(0, maxLen).trimEnd()}…` : text;
}

async function fetchFeed(source: FeedSource): Promise<NewsItem[]> {
  const feed = await parser.parseURL(source.url);
  return (feed.items ?? [])
    .slice(0, MAX_PER_SOURCE)
    .filter((item) => item.title && item.link)
    .map((item) => ({
      title: item.title!.trim(),
      link: item.link!,
      source: source.name,
      publishedAt: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
      excerpt: toExcerpt(item.contentSnippet ?? item.content ?? item.summary),
    }));
}

/**
 * Feed combinado: cada fuente que falla se descarta silenciosamente para que
 * una caída individual nunca tumbe la sección.
 */
export async function getFinancialNews(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));

  const items = results
    .filter(
      (r): r is PromiseFulfilledResult<NewsItem[]> => r.status === "fulfilled"
    )
    .flatMap((r) => r.value);

  return items
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
    .slice(0, MAX_TOTAL);
}
