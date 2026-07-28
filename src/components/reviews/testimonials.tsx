import { Star } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { ReviewForm } from "@/components/reviews/review-form";
import { fmtDate } from "@/lib/utils";
import type { Review } from "@/lib/types";

/** Estrellas de solo lectura para una reseña ya publicada. */
function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={
            n <= rating
              ? "h-4 w-4 fill-brand text-brand"
              : "h-4 w-4 fill-transparent text-border-strong"
          }
          aria-hidden
        />
      ))}
    </div>
  );
}

/**
 * Sección final del home: reseñas aprobadas + formulario para dejar la
 * propia (solo usuarios logueados, ver ReviewForm). Server Component: los
 * datos ya vienen resueltos desde page.tsx (getPublishedReviews), acá solo
 * se pintan. El único pedazo interactivo/con sesión está aislado en
 * ReviewForm.
 */
export function Testimonials({ reviews }: { reviews: Review[] }) {
  return (
    <Reveal as="section" className="py-16">
      <div className="mb-8 max-w-xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Comunidad
        </p>
        <h2 className="mt-1.5 font-serif text-[26px] font-medium tracking-tight sm:text-[30px]">
          Lo que dicen los inversores
        </h2>
      </div>

      {reviews.length > 0 ? (
        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="card-hover flex flex-col rounded-lg border border-border bg-surface p-5"
            >
              <StarRow rating={review.rating} />
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5a6168]">
                &ldquo;{review.comment}&rdquo;
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm font-medium text-foreground">{review.authorName}</span>
                <span className="font-mono text-xs text-faint">{fmtDate(review.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-10 text-sm leading-relaxed text-muted">
          Todavía no hay reseñas publicadas — si ya compraste un informe, contanos qué te
          pareció.
        </p>
      )}

      <div className="max-w-lg">
        <ReviewForm />
      </div>
    </Reveal>
  );
}
