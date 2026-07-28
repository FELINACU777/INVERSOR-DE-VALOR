"use client";

import { useActionState, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { uploadReport, type UploadState } from "@/app/admin/actions";

const initialState: UploadState = {};

const SECTOR_SUGGESTIONS = [
  "Energía",
  "Bancos",
  "Tecnología",
  "Consumo",
  "Real Estate",
  "Materias primas",
  "Macro / Renta fija",
];

export function UploadForm() {
  const [state, formAction, pending] = useActionState(uploadReport, initialState);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pricing, setPricing] = useState<"free" | "paid">("free");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileName(file ? file.name : null);
  }

  return (
    <form action={formAction} className="space-y-5 rounded-lg border border-border bg-surface p-5">
      <div>
        <label htmlFor="file" className="mb-1.5 block text-sm font-medium">
          Archivo PDF del análisis
        </label>
        <label
          htmlFor="file"
          className="flex cursor-pointer items-center gap-3 rounded border border-dashed border-border-strong px-4 py-3 text-sm text-muted transition-colors hover:border-brand hover:text-foreground"
        >
          <UploadCloud className="h-4 w-4 shrink-0" aria-hidden />
          {fileName ?? "Elegí un archivo .pdf…"}
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".pdf,application/pdf"
          required
          className="sr-only"
          onChange={handleFileChange}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
            Título
          </label>
          <input
            id="title"
            name="title"
            required
            placeholder="Ej: Vista Energy — Tesis Q2 2026"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="subtitle" className="mb-1.5 block text-sm font-medium">
            Subtítulo
          </label>
          <input
            id="subtitle"
            name="subtitle"
            placeholder="Ej: Valuación y catalizadores de corto plazo"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sector" className="mb-1.5 block text-sm font-medium">
            Sector
          </label>
          <input
            id="sector"
            name="sector"
            list="sector-suggestions"
            required
            placeholder="Ej: Energía"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
          />
          <datalist id="sector-suggestions">
            {SECTOR_SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="sentiment" className="mb-1.5 block text-sm font-medium">
            Veredicto (opcional)
          </label>
          <select
            id="sentiment"
            name="sentiment"
            defaultValue=""
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
          >
            <option value="">Sin veredicto</option>
            <option value="positive">Constructivo</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Cauteloso</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="summary" className="mb-1.5 block text-sm font-medium">
          Resumen corto (para la tarjeta del listado)
        </label>
        <textarea
          id="summary"
          name="summary"
          rows={2}
          className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
          placeholder="Una o dos frases que resuman el análisis"
        />
      </div>

      {/* Gratis / pago: condiciona si se piden precio y moneda. */}
      <div>
        <span className="mb-1.5 block text-sm font-medium">Acceso</span>
        <div className="flex gap-2">
          <label
            className={
              "flex-1 cursor-pointer rounded border px-4 py-2.5 text-center text-sm font-medium transition-colors " +
              (pricing === "free"
                ? "border-brand bg-brand/10 text-brand"
                : "border-border text-muted hover:text-foreground")
            }
          >
            <input
              type="radio"
              name="pricing"
              value="free"
              checked={pricing === "free"}
              onChange={() => setPricing("free")}
              className="sr-only"
            />
            Gratuito
          </label>
          <label
            className={
              "flex-1 cursor-pointer rounded border px-4 py-2.5 text-center text-sm font-medium transition-colors " +
              (pricing === "paid"
                ? "border-brand bg-brand/10 text-brand"
                : "border-border text-muted hover:text-foreground")
            }
          >
            <input
              type="radio"
              name="pricing"
              value="paid"
              checked={pricing === "paid"}
              onChange={() => setPricing("paid")}
              className="sr-only"
            />
            Pago
          </label>
        </div>
      </div>

      {pricing === "paid" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="mb-1.5 block text-sm font-medium">
              Precio
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min={0}
              step={100}
              required={pricing === "paid"}
              placeholder="0"
              className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="currency" className="mb-1.5 block text-sm font-medium">
              Moneda
            </label>
            <select
              id="currency"
              name="currency"
              defaultValue="ARS"
              className="w-full rounded border border-border bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
            >
              <option value="ARS">ARS</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>
      )}

      {pricing === "paid" && (
        <p className="rounded border border-warning/40 bg-warning-dim/60 px-4 py-3 text-xs leading-relaxed text-foreground/90">
          Todavía no hay pasarela de pago conectada: el PDF queda guardado en
          el bucket privado, protegido, pero ningún usuario va a poder
          comprarlo hasta la próxima etapa.
        </p>
      )}

      <label htmlFor="bestseller" className="flex cursor-pointer items-start gap-2.5">
        <input
          id="bestseller"
          name="bestseller"
          type="checkbox"
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong text-brand focus:ring-brand"
        />
        <span className="text-sm leading-relaxed text-muted">
          Destacar como &quot;Más vendido&quot; en el home (le saca el badge a
          cualquier otro reporte que lo tenga)
        </span>
      </label>

      {state.error && (
        <p className="rounded border border-negative/40 bg-negative-dim/60 px-4 py-3 text-sm leading-relaxed">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-brand disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Publicar reporte
      </button>
    </form>
  );
}
