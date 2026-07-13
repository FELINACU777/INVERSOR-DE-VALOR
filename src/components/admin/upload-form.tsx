"use client";

import { useActionState, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { uploadReport, type UploadState } from "@/app/admin/actions";

const initialState: UploadState = {};

export function UploadForm() {
  const [state, formAction, pending] = useActionState(uploadReport, initialState);
  const [fileName, setFileName] = useState<string | null>(null);
  const [title, setTitle] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName(null);
      return;
    }
    setFileName(file.name);
    if (!title) {
      const text = await file.text();
      const match = text.match(/<title[^>]*>([^<]*)<\/title>/i);
      if (match) setTitle(match[1].trim());
    }
  }

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-border bg-surface p-5">
      <div>
        <label htmlFor="file" className="mb-1.5 block text-sm font-medium">
          Archivo HTML del reporte
        </label>
        <label
          htmlFor="file"
          className="flex cursor-pointer items-center gap-3 rounded border border-dashed border-border-strong px-4 py-3 text-sm text-muted transition-colors hover:border-brand hover:text-foreground"
        >
          <UploadCloud className="h-4 w-4 shrink-0" aria-hidden />
          {fileName ?? "Elegí un archivo .html…"}
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".html,.htm,text/html"
          required
          className="sr-only"
          onChange={handleFileChange}
        />
      </div>

      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
          Título
        </label>
        <input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Se autocompleta con el <title> del archivo"
          className="w-full rounded border border-border bg-background px-3 py-2 text-sm placeholder:text-faint focus:border-brand focus:outline-none"
        />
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

      {state.error && (
        <p className="rounded border border-negative/40 bg-negative-dim/60 px-4 py-3 text-sm leading-relaxed">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded bg-brand px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Publicar reporte
      </button>
    </form>
  );
}
