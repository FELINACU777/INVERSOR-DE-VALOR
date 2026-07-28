import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { deleteReport, setBestseller } from "@/app/admin/actions";
import { fmtDate, fmtPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Report } from "@/lib/types";

export function ReportRow({ report }: { report: Report }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded border border-border bg-surface px-4 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/analisis/${report.slug}`}
            className="truncate text-sm font-medium hover:text-brand"
          >
            {report.title}
          </Link>
          {report.isBestseller && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-background">
              <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
              Más vendido
            </span>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-xs text-faint">
          <span>{fmtDate(report.publishedAt)}</span>
          <span>·</span>
          <span>/analisis/{report.slug}</span>
          {report.sector && (
            <>
              <span>·</span>
              <span>{report.sector}</span>
            </>
          )}
          <span>·</span>
          <span className={report.isFree ? "text-positive" : "text-brand"}>
            {report.isFree
              ? "Gratis"
              : fmtPrice(report.price ?? 0, report.currency ?? "ARS")}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <form action={setBestseller.bind(null, report.id, !report.isBestseller)}>
          <button
            type="submit"
            className={cn(
              "flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium transition-colors",
              report.isBestseller
                ? "text-muted hover:bg-surface-raised hover:text-foreground"
                : "text-brand hover:bg-brand/10"
            )}
          >
            <Star className={cn("h-3.5 w-3.5", report.isBestseller && "fill-current")} aria-hidden />
            {report.isBestseller ? "Quitar" : "Más vendido"}
          </button>
        </form>
        <form action={deleteReport.bind(null, report.id)}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-negative transition-colors hover:bg-negative-dim"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            Eliminar
          </button>
        </form>
      </div>
    </li>
  );
}
