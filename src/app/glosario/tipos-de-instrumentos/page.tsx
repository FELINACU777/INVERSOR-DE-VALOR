import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Disclaimer } from "@/components/ui/disclaimer";
import { InstrumentComparison } from "@/components/glosario/instrument-comparison";

export const metadata: Metadata = {
  title: "Tipos de instrumentos: acciones, CEDEARs, letras y más",
  description:
    "Acciones argentinas, CEDEARs, letras, caución bursátil y ETFs: qué es cada uno y en qué se diferencian por plazo y riesgo.",
};

export default function TiposDeInstrumentosPage() {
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
          kicker="Instrumentos"
          title="Qué podés comprar en el mercado argentino"
          description="Acciones, CEDEARs, letras, cauciones, ETFs — cada uno cumple un rol distinto según el riesgo y el plazo que busques."
        />
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            No todos los instrumentos sirven para lo mismo. Antes de elegir
            uno conviene tener claro, al menos, en qué moneda está
            expresado, qué tan rápido podés convertirlo de nuevo en efectivo
            (liquidez) y qué tan expuesto está a que su precio se mueva
            fuerte (riesgo).
          </p>
        </section>

        <section>
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
            De un vistazo
          </h2>
          <InstrumentComparison />
        </section>

        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            Cualquiera de estos términos que quieras repasar más adelante
            también está en el{" "}
            <Link href="/glosario" className="font-medium text-brand hover:text-brand-hover">
              Glosario
            </Link>{" "}
            con ejemplos numéricos.
          </p>
        </section>
      </div>

      <div className="mt-10">
        <Disclaimer />
      </div>
    </div>
  );
}
