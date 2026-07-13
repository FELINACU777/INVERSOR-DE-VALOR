import type { Metadata } from "next";
import { GLOSSARY, GLOSSARY_CATEGORIES } from "@/data/glossary";
import { TermAccordion } from "@/components/glosario/term-accordion";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Glosario financiero",
  description:
    "Términos financieros complejos explicados en lenguaje sencillo: Beta, drawdown, FCF yield, brecha CCL/MEP y más.",
};

export default function GlosarioPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Glosario financiero"
        title="La jerga del mercado, en criollo"
        description="Cada término explicado en lenguaje sencillo, con un ejemplo concreto. Ideal para leer los reportes sin abrir veinte pestañas."
      />
      <div className="mt-10">
        <TermAccordion terms={GLOSSARY} categories={GLOSSARY_CATEGORIES} />
      </div>
    </div>
  );
}
