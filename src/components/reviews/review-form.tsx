"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { submitReview, type ReviewFormState } from "@/app/actions";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const initialState: ReviewFormState = {};

/**
 * Formulario de reseña, solo visible para usuarios logueados. La sesión se
 * resuelve del lado del cliente (mismo patrón que Navbar): así Testimonials
 * y page.tsx siguen siendo Server Components sin cookies(), y el home no
 * pierde ISR por esto.
 */
export function ReviewForm() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoggedIn(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
  }, []);

  // null = todavía no sabemos si hay sesión: no renderizamos nada para
  // evitar el parpadeo de "iniciá sesión" → formulario apenas carga.
  if (loggedIn === null) return null;

  if (!loggedIn) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface px-6 py-8 text-center">
        <p className="text-sm text-muted">
          Iniciá sesión para dejar tu calificación y comentario.
        </p>
        <Link
          href="/login?next=/"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  if (state.success) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-positive/40 bg-positive-dim/60 px-5 py-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-positive" aria-hidden />
        <p className="text-sm leading-relaxed">
          ¡Gracias por tu reseña! Se va a publicar apenas la revisemos.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="rounded-lg border border-border bg-surface p-5">
      <input type="hidden" name="rating" value={rating} />

      <span className="mb-1.5 block text-sm font-medium">Tu calificación</span>
      <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHoverRating(n)}
            aria-label={`${n} estrella${n > 1 ? "s" : ""}`}
            className="p-0.5"
          >
            <Star
              className={cn(
                "h-6 w-6 transition-colors",
                (hoverRating || rating) >= n
                  ? "fill-brand text-brand"
                  : "fill-transparent text-border-strong"
              )}
              aria-hidden
            />
          </button>
        ))}
      </div>

      <label htmlFor="comment" className="mb-1.5 mt-4 block text-sm font-medium">
        Tu comentario
      </label>
      <textarea
        id="comment"
        name="comment"
        required
        maxLength={500}
        rows={3}
        placeholder="Contanos tu experiencia con los análisis…"
        className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
      />

      {state.error && (
        <p className="mt-2 rounded border border-negative/40 bg-negative-dim/60 px-3 py-2 text-xs leading-relaxed text-foreground/90">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || rating === 0}
        className="mt-3 inline-flex items-center gap-2 rounded-[3px] bg-ink px-4 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-brand disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Enviar reseña
      </button>
    </form>
  );
}
