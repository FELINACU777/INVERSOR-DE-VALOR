import type { Metadata } from "next";
import { CompoundCalculator } from "@/components/calculadora/compound-calculator";
import { CarryTradeCalculator } from "@/components/calculadora/carry-trade-calculator";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Calculadora de interés compuesto",
  description:
    "Simulá la evolución de tu capital con aportes semanales y un rendimiento anual del 8 %.",
};

export default function CalculadoraPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Herramientas"
        title="Calculadora de interés compuesto"
        description="Ingresá tu inversión inicial y cuánto podés aportar por semana. La simulación asume un rendimiento anual fijo del 8 % — cercano al retorno histórico real de la renta variable global."
      />
      <div className="mt-10">
        <CompoundCalculator />
      </div>

      <Reveal as="section" className="mt-16 border-t border-border pt-12">
        <h2 className="mb-1 font-serif text-[22px] font-medium tracking-tight">
          Calculadora de carry trade
        </h2>
        <p className="mb-6 max-w-2xl text-sm text-muted">
          Estimá el resultado en dólares de una bicicleta financiera en pesos:
          tasa del instrumento contra la devaluación del dólar oficial dentro
          de la banda cambiaria proyectada.
        </p>
        <CarryTradeCalculator />
      </Reveal>
    </div>
  );
}
