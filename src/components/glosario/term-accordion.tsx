"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlossaryTerm } from "@/lib/types";

/**
 * Acordeón del glosario (Client Component): tarjetas desplegables con
 * búsqueda y filtro por categoría, todo del lado del cliente.
 */
export function TermAccordion({
  terms,
  categories,
}: {
  terms: GlossaryTerm[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [openTerm, setOpenTerm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((t) => {
      if (category && t.category !== category) return false;
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.short.toLowerCase().includes(q) ||
        t.explanation.toLowerCase().includes(q)
      );
    });
  }, [terms, query, category]);

  return (
    <div>
      {/* Controles de búsqueda y filtro */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar término (ej. Beta, drawdown…)"
            className="w-full rounded border border-border bg-surface py-2 pl-9 pr-3 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
            aria-label="Buscar en el glosario"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={cn(
              "rounded-full border border-border px-3 py-1 font-mono text-xs transition-colors",
              category === null
                ? "border-brand bg-brand/10 text-brand"
                : "text-muted hover:text-foreground"
            )}
          >
            Todas
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat === category ? null : cat)}
              className={cn(
                "rounded-full border border-border px-3 py-1 font-mono text-xs transition-colors",
                category === cat
                  ? "border-brand bg-brand/10 text-brand"
                  : "text-muted hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas desplegables */}
      <ul className="mt-6 space-y-2">
        {filtered.map((t) => {
          const isOpen = openTerm === t.term;
          return (
            <li
              key={t.term}
              className={cn(
                "rounded-lg border bg-surface transition-colors",
                isOpen ? "border-brand/50" : "border-border"
              )}
            >
              <button
                type="button"
                onClick={() => setOpenTerm(isOpen ? null : t.term)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 px-5 py-4 text-left"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-[17px] font-semibold tracking-tight">{t.term}</span>
                    <span className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-faint">
                      {t.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{t.short}</p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-faint transition-transform",
                    isOpen && "rotate-180 text-brand"
                  )}
                  aria-hidden
                />
              </button>
              {isOpen && (
                <div className="border-t border-border px-5 py-4">
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {t.explanation}
                  </p>
                  {t.example && (
                    <p className="mt-3 rounded border-l-2 border-brand bg-surface-raised px-4 py-3 font-mono text-xs leading-relaxed text-muted">
                      Ejemplo: {t.example}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="rounded-lg border border-border bg-surface px-5 py-8 text-center text-sm text-muted">
            No encontramos términos para “{query}”. Probá con otra palabra.
          </li>
        )}
      </ul>
    </div>
  );
}
