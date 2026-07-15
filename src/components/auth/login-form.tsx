"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "error";

/** Formulario de inicio de sesión contra Supabase Auth (Client Component). */
export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus("error");
      setMessage(
        "El login aún no está habilitado: falta configurar las variables de Supabase (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY)."
      );
      return;
    }

    setStatus("loading");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setStatus("error");
      setMessage(
        error.message === "Invalid login credentials"
          ? "Email o contraseña incorrectos."
          : error.message
      );
      return;
    }

    // El cliente de @supabase/ssr ya escribió la cookie de sesión: refresh()
    // fuerza a los Server Components (navbar incluido) a releerla antes de
    // navegar, así no queda un instante mostrando el estado "deslogueado".
    router.refresh();
    router.push(next && next.startsWith("/") ? next : "/");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
          className="w-full rounded border border-border bg-surface px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Tu contraseña"
          className="w-full rounded border border-border bg-surface px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
        />
      </div>

      {status === "error" && (
        <p className="rounded border border-negative/40 bg-negative-dim/60 px-4 py-3 text-sm leading-relaxed text-foreground/90">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-ink px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-brand disabled:opacity-60"
      >
        {status === "loading" && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        )}
        Ingresar
      </button>
    </form>
  );
}
