import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, DollarSign, Landmark, Layers } from "lucide-react";
import { GLOSSARY, GLOSSARY_CATEGORIES } from "@/data/glossary";
import { TermAccordion } from "@/components/glosario/term-accordion";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Glosario financiero",
  description:
    "Términos financieros complejos explicados en lenguaje sencillo: Beta, drawdown, FCF yield, brecha CCL/MEP y más.",
};

/**
 * Guías largas, separadas del acordeón de términos a propósito: cada una
 * tiene su propia ruta y metadata (mejor SEO por tema puntual) en vez de
 * vivir como texto extra dentro de esta misma página.
 */
const GUIDES = [
  {
    href: "/glosario/value-investing",
    icon: Landmark,
    title: "Nuestra filosofía",
    description: "Qué es el value investing y por qué nos llamamos así.",
  },
  {
    href: "/glosario/como-empezar-a-invertir",
    icon: Compass,
    title: "Primeros pasos",
    description: "Por qué invertir y qué necesitás para hacerlo en Argentina.",
  },
  {
    href: "/glosario/tipos-de-instrumentos",
    icon: Layers,
    title: "Tipos de instrumentos",
    description: "Acciones, CEDEARs, letras, caución y ETFs, en una frase cada uno.",
  },
  {
    href: "/glosario/tipos-de-dolares",
    icon: DollarSign,
    title: "Tipos de dólares",
    description: "Oficial, MEP, CCL y blue — y por qué el CEDEAR usa el CCL.",
  },
];

export default function GlosarioPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Glosario financiero"
        title="La jerga del mercado, en criollo"
        description="Cada término explicado en lenguaje sencillo, con un ejemplo concreto. Ideal para leer los reportes sin abrir veinte pestañas."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((guide) => (
          <Link
            key={guide.href}
            href={guide.href}
            className="group block rounded-lg border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_8px_20px_rgba(24,28,31,0.08)]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#f3ece0] text-brand">
              <guide.icon className="h-4 w-4" aria-hidden />
            </div>
            <h2 className="mt-3 font-serif text-[16px] font-semibold tracking-tight">
              {guide.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{guide.description}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-brand">
              Leer guía
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-14 border-t border-border pt-10">
        <h2 className="mb-1 font-serif text-[20px] font-medium tracking-tight">
          Términos, de la A a la Z
        </h2>
        <p className="mb-6 text-sm text-muted">
          Buscá un término puntual con un ejemplo numérico corto.
        </p>
        <TermAccordion terms={GLOSSARY} categories={GLOSSARY_CATEGORIES} />
      </div>
    </div>
  );
}
