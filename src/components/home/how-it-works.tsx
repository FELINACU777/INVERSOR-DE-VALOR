import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

/**
 * Reemplaza a la vieja grilla "Explorá la plataforma" (duplicaba la nav):
 * acá el objetivo no es listar secciones del sitio, sino explicarle a
 * alguien que nunca compró un informe cómo es el proceso, en 3 pasos
 * concretos. Contenido fijo — no depende de datos, por eso no es async.
 */
const STEPS = [
  {
    number: "01",
    title: "Elegí tu informe",
    description:
      "Explorá el catálogo por sector, precio o veredicto y encontrá el análisis que necesitás.",
  },
  {
    number: "02",
    title: "Pagá de forma simple",
    description:
      "Transferencia bancaria, coordinada por WhatsApp. Confirmamos tu compra en minutos.",
  },
  {
    number: "03",
    title: "Recibí tu PDF",
    description:
      "Descarga inmediata. Múltiplos, riesgos y veredicto, sin jerga innecesaria.",
  },
];

export function HowItWorks() {
  return (
    <Reveal as="section" className="py-16">
      <div className="mb-10 max-w-xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Cómo funciona
        </p>
        <h2 className="mt-1.5 font-serif text-[26px] font-medium tracking-tight sm:text-[30px]">
          De la duda a la decisión, en tres pasos
        </h2>
      </div>

      <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
        {STEPS.map((step) => (
          <div key={step.number}>
            <span className="font-serif text-[32px] font-semibold leading-none text-brand">
              {step.number}
            </span>
            <h3 className="mt-3 font-serif text-[18px] font-semibold tracking-tight">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5a6168]">
              {step.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href="/analisis"
          className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-[22px] py-3 text-[14px] font-semibold text-background transition-all hover:-translate-y-px hover:bg-brand"
        >
          Ver el catálogo completo
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </Reveal>
  );
}
