import { Check, Star, Trash2 } from "lucide-react";
import { approveReview, deleteReview } from "@/app/admin/actions";
import { fmtDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AdminReview } from "@/lib/reviews";

export function ReviewRow({ review }: { review: AdminReview }) {
  return (
    <li className="rounded border border-border bg-surface px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{review.authorName}</span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
                review.isPublished
                  ? "border-positive/30 bg-positive-dim text-positive"
                  : "border-warning/30 bg-warning-dim text-warning"
              )}
            >
              {review.isPublished ? "Publicada" : "Pendiente"}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={
                  n <= review.rating
                    ? "h-3.5 w-3.5 fill-brand text-brand"
                    : "h-3.5 w-3.5 fill-transparent text-border-strong"
                }
                aria-hidden
              />
            ))}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{review.comment}</p>
          <p className="mt-1 font-mono text-xs text-faint">{fmtDate(review.createdAt)}</p>
        </div>

        <div className="flex shrink-0 gap-2">
          {!review.isPublished && (
            <form action={approveReview.bind(null, review.id)}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded bg-positive-dim px-3 py-1.5 text-xs font-semibold text-positive transition-colors hover:opacity-80"
              >
                <Check className="h-3.5 w-3.5" aria-hidden />
                Aprobar
              </button>
            </form>
          )}
          <form action={deleteReview.bind(null, review.id)}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded bg-negative-dim px-3 py-1.5 text-xs font-semibold text-negative transition-colors hover:opacity-80"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              {review.isPublished ? "Quitar" : "Rechazar"}
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}
