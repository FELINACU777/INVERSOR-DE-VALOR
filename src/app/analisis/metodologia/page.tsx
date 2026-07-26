import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Cómo leer un informe de análisis fundamental",
  description:
    "Qué contiene cada sección de un reporte, en qué orden conviene leerla y qué significa cada semáforo — para sacar tus propias conclusiones con criterio.",
};

// Mapa resumido del informe: mismo contenido que la guía completa en PDF,
// pero condensado a 2 columnas para que se lea rápido en pantalla.
const REPORT_MAP = [
  {
    section: "Portada",
    content: "Fecha del informe y valores de referencia (dólar CCL/MEP, S&P 500, VIX, bono 10Y)",
  },
  {
    section: "Resumen ejecutivo",
    content: "Una fila por activo: veredicto, score, margen de seguridad, señal técnica",
  },
  {
    section: "Contexto macro",
    content: "El clima general del mercado y cómo afecta a los activos analizados",
  },
  {
    section: "Análisis por activo",
    content: "Fundamental, técnico, opiniones de analistas y veredicto con plan de acción",
  },
  {
    section: "Ranking",
    content: "Todos los activos ordenados de mejor a peor score, para comparar dentro del sector",
  },
  {
    section: "Sin oportunidad",
    content: "Activos descartados, con el motivo y la condición para reconsiderarlos",
  },
];

const CHECKLIST = [
  "Portada: confirmá fecha y tipos de cambio de referencia.",
  "Resumen ejecutivo: identificá los activos en verde.",
  "Conclusión macro (final del contexto macro).",
  "Ranking: comparás los activos de cada sector entre sí.",
  "Para cada activo que te interese: score desglosado, margen de seguridad, técnico y veredicto.",
  "Si vas a operar: tabla de plan de acción, precios en USD y equivalente CEDEAR-MEP.",
  "Sección de activos sin oportunidad: condiciones de re-entrada.",
];

export default function MetodologiaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/analisis"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Todos los análisis
      </Link>

      <div className="mt-6">
        <SectionHeader
          kicker="Guía de lectura"
          title="Cómo leer un informe de análisis fundamental"
          description="Qué contiene cada sección, en qué orden conviene leerla y qué significa cada semáforo — para sacar tus propias conclusiones con criterio."
        />
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="font-serif text-lg font-medium tracking-tight">
            Para qué sirve esta guía
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Cada informe sigue siempre la misma estructura: portada, resumen
            ejecutivo, contexto macro, análisis por activo, ranking y activos
            sin oportunidad. Conocer ese mapa de antemano te permite ir
            directo a lo que te interesa, en vez de leer todo de corrido cada
            vez.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg font-medium tracking-tight">
            El mapa del informe
          </h2>
          <div className="mt-3 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-raised text-left text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-4 py-2.5 font-medium">Sección</th>
                  <th className="px-4 py-2.5 font-medium">Qué encontrás ahí</th>
                </tr>
              </thead>
              <tbody>
                {REPORT_MAP.map((row) => (
                  <tr key={row.section} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 align-top font-medium">{row.section}</td>
                    <td className="px-4 py-3 align-top text-muted">{row.content}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            <strong className="text-foreground">Cómo leerlo la primera vez:</strong>{" "}
            Resumen ejecutivo → Ranking → el detalle de los activos que te
            interesaron en Análisis por activo → Contexto macro completo, al
            menos una vez por informe.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-lg font-medium tracking-tight">
            Checklist de lectura rápida
          </h2>
          <ol className="mt-3 space-y-2">
            {CHECKLIST.map((item, i) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                <span className="font-mono text-xs font-semibold text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="font-serif text-lg font-medium tracking-tight">
            Sobre las fuentes y los límites del informe
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Los informes se elaboran a partir de datos duros, estadísticas y
            proyecciones extraídos de fuentes autorizadas, vigentes a la
            fecha que figura en la portada de cada reporte. Aun así, es una
            herramienta de apoyo a la decisión: no constituye una
            recomendación de inversión ni una sugerencia de compra o venta de
            ningún activo. Las decisiones son responsabilidad exclusiva de
            quien las toma.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            ¿Te cruzaste con un término que no conocés?{" "}
            <Link href="/glosario" className="font-medium text-brand hover:text-brand-hover">
              Buscalo en el Glosario
            </Link>
            .
          </p>
        </section>

        <section className="rounded-lg border border-border bg-surface-raised p-6">
          <h2 className="font-serif text-lg font-medium tracking-tight">
            ¿Querés el detalle completo?
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Esta página resume lo esencial. La guía completa —cómo se pondera
            el score, el margen de seguridad, los tramos de entrada y cómo
            comparar activos del mismo sector— está disponible para
            descargar.
          </p>
          <a
            href="/guia-lectura-informes.pdf"
            download
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <Download className="h-4 w-4" aria-hidden />
            Descargar guía completa (PDF)
          </a>
        </section>
      </div>
    </div>
  );
}
