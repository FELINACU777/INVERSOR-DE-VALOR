import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Timeline } from "@/components/glosario/timeline";

export const metadata: Metadata = {
  title: "Qué es el value investing",
  description:
    "El value investing no es una moda: es una forma de analizar empresas que tiene casi un siglo y que sigue siendo la base de este sitio.",
};

const EVENTS = [
  {
    year: "1934",
    title: "Security Analysis",
    description:
      "Benjamin Graham y David Dodd publican el libro fundacional del análisis de empresas basado en números, no en rumores, a la sombra del Crac del 29.",
  },
  {
    year: "1949",
    title: "El inversor inteligente",
    description:
      "Graham resume esas ideas para el público general: valor intrínseco, margen de seguridad y disciplina frente a los vaivenes del mercado.",
  },
  {
    year: "Años 50",
    title: "Un alumno en Columbia",
    description:
      "Un joven Warren Buffett estudia con Graham y trabaja unos años junto a él antes de aplicar esas ideas por su cuenta.",
  },
  {
    year: "1965",
    title: "Berkshire Hathaway",
    description:
      "Buffett toma el control de la compañía y, con la influencia de Charlie Munger, evoluciona el criterio hacia pagar un precio razonable por una empresa excelente, en vez de un precio mínimo por cualquier empresa.",
  },
  {
    year: "Hoy",
    title: "El mismo criterio",
    description:
      "Estimar qué vale realmente una empresa y exigir un margen de seguridad antes de comprar sigue siendo la base de cualquier análisis fundamental serio — incluido el de este sitio.",
  },
];

export default function ValueInvestingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/glosario"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Glosario financiero
      </Link>

      <div className="mt-6">
        <SectionHeader
          kicker="Nuestra filosofía"
          title="Qué es el value investing (y por qué nos llamamos así)"
          description="El value investing no es una moda: es una forma de analizar empresas que tiene casi un siglo y que sigue siendo la base de este sitio."
        />
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            El value investing (inversión en valor) parte de una idea
            simple: el precio de una acción en un momento dado no siempre
            refleja lo que esa empresa realmente vale. El trabajo del
            inversor es estimar ese valor real —el “valor intrínseco”— y
            comprar solo cuando el precio de mercado está claramente por
            debajo, dejando un colchón de seguridad para cuando el análisis
            se equivoca.
          </p>
        </section>

        <section>
          <h2 className="mb-5 font-serif text-lg font-medium tracking-tight">
            Cómo llegamos hasta acá
          </h2>
          <Timeline events={EVENTS} />
        </section>

        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            Nada de esto es un dato de color: es el criterio que usamos en
            cada reporte de{" "}
            <Link href="/analisis" className="font-medium text-brand hover:text-brand-hover">
              Análisis
            </Link>
            . Cuando ves “margen de seguridad” en un informe, viene directo
            de esta idea — podés ver la definición corta, con ejemplo
            numérico, en el{" "}
            <Link href="/glosario" className="font-medium text-brand hover:text-brand-hover">
              Glosario
            </Link>
            .
          </p>
        </section>
      </div>

      <div className="mt-10">
        <Disclaimer />
      </div>
    </div>
  );
}
