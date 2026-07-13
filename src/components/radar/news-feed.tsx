import { ExternalLink, Newspaper } from "lucide-react";
import { getFinancialNews } from "@/lib/rss";
import { timeAgo } from "@/lib/utils";

/**
 * Feed de noticias financieras (Server Component asíncrono).
 * Consume los RSS en el servidor; el cliente recibe solo HTML.
 */
export async function NewsFeed() {
  const news = await getFinancialNews();

  if (news.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-surface px-5 py-8 text-center text-sm text-muted">
        No pudimos cargar noticias en este momento. Volvé a intentar en unos
        minutos.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {news.map((item) => (
        <li key={item.link}>
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-brand/50 hover:bg-surface-raised"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-faint">
              <span className="flex items-center gap-1.5 font-medium text-brand">
                <Newspaper className="h-3 w-3" aria-hidden />
                {item.source}
              </span>
              <time dateTime={item.publishedAt}>{timeAgo(item.publishedAt)}</time>
            </div>
            <h3 className="mt-2 text-sm font-medium leading-snug tracking-tight group-hover:text-brand">
              {item.title}
            </h3>
            {item.excerpt && (
              <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-muted">
                {item.excerpt}
              </p>
            )}
            <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-faint transition-colors group-hover:text-brand">
              Leer en la fuente
              <ExternalLink className="h-2.5 w-2.5" aria-hidden />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
