"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Status = "idle" | "loading" | "success" | "error";

const INVESTOR_LEVELS = [
  { value: "novato", label: "Novato — recién empiezo" },
  { value: "intermedio", label: "Intermedio — ya invierto hace tiempo" },
  { value: "avanzado", label: "Avanzado — sigo el mercado de cerca" },
];

const REFERRAL_SOURCES = [
  { value: "redes", label: "Redes sociales" },
  { value: "recomendacion", label: "Recomendación de alguien" },
  { value: "busqueda", label: "Buscando en Google" },
  { value: "otro", label: "Otro" },
];

const inputClass =
  "w-full rounded border border-border bg-surface px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none";

/** Formulario de registro contra Supabase Auth (Client Component). */
export function SignupForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [investorLevel, setInvestorLevel] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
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
        "El registro aún no está habilitado: falta configurar las variables de Supabase (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY)."
      );
      return;
    }

    setStatus("loading");
    // Nombre/apellido/teléfono/nivel/referido viajan como metadata del
    // signup (options.data): Supabase los guarda en auth.users y un trigger
    // en la base los copia a public.profiles apenas se crea el usuario (ver
    // supabase/schema.sql). El formulario nunca escribe directo en la tabla.
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
          investor_level: investorLevel || null,
          referral_source: referralSource || null,
          marketing_consent: marketingConsent,
        },
      },
    });
    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }
    setStatus("success");
    setMessage(
      "¡Cuenta creada! Revisá tu correo para confirmar la dirección y activar el acceso."
    );
  }

  if (status === "success") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-positive/40 bg-positive-dim/60 px-5 py-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-positive" aria-hidden />
        <p className="text-sm leading-relaxed">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium">
            Nombre
          </label>
          <input
            id="firstName"
            type="text"
            required
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium">
            Apellido
          </label>
          <input
            id="lastName"
            type="text"
            required
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium">
          Teléfono / WhatsApp
        </label>
        <input
          id="phone"
          type="tel"
          required
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="11 2345-6789"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-faint">
          Poné característica + número (ej: 11 2345-6789). Lo usamos para coordinar
          tu compra por WhatsApp si hace falta.
        </p>
      </div>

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
          className={inputClass}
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
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 8 caracteres"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="investorLevel" className="mb-1.5 block text-sm font-medium">
          Nivel como inversor <span className="font-normal text-faint">(opcional)</span>
        </label>
        <select
          id="investorLevel"
          value={investorLevel}
          onChange={(e) => setInvestorLevel(e.target.value)}
          className={inputClass}
        >
          <option value="">Seleccioná una opción</option>
          {INVESTOR_LEVELS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="referralSource" className="mb-1.5 block text-sm font-medium">
          ¿Cómo nos conociste? <span className="font-normal text-faint">(opcional)</span>
        </label>
        <select
          id="referralSource"
          value={referralSource}
          onChange={(e) => setReferralSource(e.target.value)}
          className={inputClass}
        >
          <option value="">Seleccioná una opción</option>
          {REFERRAL_SOURCES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <label htmlFor="marketingConsent" className="flex cursor-pointer items-start gap-2.5">
        <input
          id="marketingConsent"
          type="checkbox"
          checked={marketingConsent}
          onChange={(e) => setMarketingConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong text-brand focus:ring-brand"
        />
        <span className="text-sm leading-relaxed text-muted">
          Quiero recibir reportes semanales y noticias sobre análisis de mercados.
        </span>
      </label>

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
        Crear cuenta
      </button>

      <p className="text-xs leading-relaxed text-faint">
        Al crear tu cuenta aceptás que el contenido de la plataforma es
        educativo y no constituye recomendación de inversión.
      </p>
    </form>
  );
}
