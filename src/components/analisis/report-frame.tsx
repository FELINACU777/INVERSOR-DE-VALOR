"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Renderiza el HTML subido por el admin dentro de un <iframe> aislado.
 *
 * Por qué un iframe y no dangerouslySetInnerHTML: los reportes reales traen
 * <script> propios (ej. gráficos Chart.js sobre <canvas>) y un navegador
 * NUNCA ejecuta <script> insertado vía innerHTML. Un iframe con srcDoc sí
 * carga el documento completo — estilos, fuentes y scripts incluidos — y
 * además aísla ese CSS/JS del resto del sitio (sin colisión de ids/clases).
 *
 * sandbox="allow-scripts allow-popups" deliberadamente NO incluye
 * allow-same-origin: así el contenido no puede leer cookies/DOM del sitio
 * padre ni "escaparse" del sandbox, aunque el HTML sea de origen confiable
 * (solo el admin autenticado puede subirlo).
 */

const FRAME_HEAD_STYLES = `
  :root{--background:#0b0e13;--surface:#11161d;--surface-raised:#171e27;--border:#232b36;--border-strong:#323d4b;--foreground:#e8eaed;--muted:#8d97a5;--faint:#5c6672;--brand:#37b3aa;--brand-dim:#1e6d68;--positive:#3fb68b;--positive-dim:#14352a;--warning:#e0a83e;--warning-dim:#38290e;--negative:#e5484d;--negative-dim:#3a1519;}
  *{box-sizing:border-box}
  body{margin:0;padding:24px;background:var(--background);color:var(--foreground);font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;line-height:1.7;font-size:0.95rem}
  h1,h2,h3{margin:1.5em 0 0.6em;letter-spacing:-0.01em}
  p{margin:0.9em 0}
  a{color:var(--brand)}
  table{width:100%;border-collapse:collapse;font-family:ui-monospace,"SF Mono","IBM Plex Mono",monospace;font-size:0.85rem;margin:1.2em 0}
  th{background:var(--surface-raised);color:var(--muted);text-align:left;padding:.6em .9em;border-bottom:1px solid var(--border-strong);text-transform:uppercase;font-size:.72rem;letter-spacing:.06em}
  td{padding:.55em .9em;border-bottom:1px solid var(--border)}
  .pos{color:var(--positive)} .warn{color:var(--warning)} .neg{color:var(--negative)}
  blockquote{border-left:3px solid var(--brand);padding:.4em 1em;margin:1.2em 0;background:var(--surface);color:var(--muted)}
`;

const RESIZE_SCRIPT = `
<script>
  function __reportSize(){
    parent.postMessage({ __reportFrameHeight: document.documentElement.scrollHeight }, '*');
  }
  window.addEventListener('load', __reportSize);
  window.addEventListener('resize', __reportSize);
  if (window.ResizeObserver) new ResizeObserver(__reportSize).observe(document.body);
  setTimeout(__reportSize, 300);
</script>
`;

function isFullDocument(html: string): boolean {
  return /<html[\s>]/i.test(html);
}

/** Envuelve fragmentos sueltos en un documento completo; a los documentos completos solo les inyecta el script de auto-resize. */
function toIframeDocument(html: string): string {
  if (isFullDocument(html)) {
    return /<\/body>/i.test(html)
      ? html.replace(/<\/body>/i, `${RESIZE_SCRIPT}</body>`)
      : `${html}${RESIZE_SCRIPT}`;
  }
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${FRAME_HEAD_STYLES}</style></head><body>${html}${RESIZE_SCRIPT}</body></html>`;
}

export function ReportFrame({ html }: { html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(480);
  const doc = toIframeDocument(html);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const value = (event.data as { __reportFrameHeight?: number } | undefined)
        ?.__reportFrameHeight;
      if (typeof value === "number" && value > 0) setHeight(value);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      ref={iframeRef}
      srcDoc={doc}
      title="Contenido del reporte"
      className="w-full rounded-lg border border-border"
      style={{ height, border: "none" }}
      sandbox="allow-scripts allow-popups"
    />
  );
}
