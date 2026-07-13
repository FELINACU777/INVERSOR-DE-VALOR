import type { Metadata } from "next";
import { CompoundCalculator } from "@/components/calculadora/compound-calculator";
import { SectionHeader } from "@/components/ui/section-header";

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
    </div>
  );
}
