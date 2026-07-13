import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteReport } from "@/app/admin/actions";
import { fmtDate } from "@/lib/utils";
import type { Report } from "@/lib/types";

export function ReportRow({ report }: { report: Report }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded border border-border bg-surface px-4 py-3">
      <div className="min-w-0">
        <Link
          href={`/analisis/${report.slug}`}
          className="block truncate text-sm font-medium hover:text-brand"
        >
          {report.title}
        </Link>
        <p className="font-mono text-xs text-faint">
          {fmtDate(report.publishedAt)} · /analisis/{report.slug}
        </p>
      </div>
      <form action={deleteReport.bind(null, report.id)}>
        <button
          type="submit"
          className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-negative transition-colors hover:bg-negative-dim"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          Eliminar
        </button>
      </form>
    </li>
  );
}
