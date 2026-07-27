import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Disclaimer } from "@/components/ui/disclaimer";
import { DollarComparison } from "@/components/glosario/dollar-comparison";

export const metadata: Metadata = {
  title: "Tipos de dólar en Argentina: oficial, MEP, CCL y blue",
  description:
    "En Argentina no hay “un” dólar. Entender la diferencia entre cada cotización es clave para leer cualquier informe financiero del país.",
};

export default function TiposDeDolaresPage() {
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
          kicker="Dólar en Argentina"
          title="Oficial, MEP, CCL, blue: las cuatro cotizaciones que conviene distinguir"
          description="En Argentina no hay “un” dólar. Entender la diferencia entre cada cotización es clave para leer cualquier informe financiero del país."
        />
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            En la mayoría de los países del mundo hay un único tipo de
            cambio. En Argentina conviven varias cotizaciones del dólar al
            mismo tiempo, cada una con un origen y un uso distinto.
          </p>
        </section>

        <section>
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
            De un vistazo
          </h2>
          <DollarComparison />
        </section>

        <section className="space-y-6">
          <div>
            <h3 className="font-serif text-base font-medium tracking-tight">
              Dólar oficial
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Es el tipo de cambio que fija el sistema financiero regulado
              (bancos, casas de cambio autorizadas) para las operaciones de
              comercio exterior y para la mayoría de las transacciones
              cotidianas en moneda extranjera. Suele estar sujeto a
              regulaciones del Banco Central.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium tracking-tight">
              Dólar MEP (o “dólar bolsa”)
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Se obtiene comprando un bono o un CEDEAR en pesos y vendiendo
              ese mismo activo en dólares, ambas puntas dentro del mercado
              local. Es un mecanismo legal para hacerse de dólares sin
              pasar por el mercado oficial, y su cotización surge
              directamente de esa operación en el mercado de capitales.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium tracking-tight">
              Dólar CCL (Contado con Liquidación)
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Es prácticamente el mismo mecanismo que el MEP —comprar un
              activo en pesos y venderlo en dólares— con una diferencia
              clave: la punta en dólares se liquida en el exterior, no en
              Argentina. Por eso el CCL es la cotización que conecta el peso
              con el dólar “de afuera”, y es la referencia que se usa para
              traer dólares al país o sacarlos, dentro del marco legal
              vigente en cada momento.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium tracking-tight">
              Dólar blue
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Es la cotización del mercado informal, que se mueve libremente
              según oferta y demanda fuera del circuito bancario y
              bursátil.
            </p>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-serif text-lg font-medium tracking-tight">
            Por qué el CEDEAR se relaciona con el dólar CCL
          </h2>
          <p className="text-[15px] leading-relaxed text-muted">
            Un CEDEAR representa una acción que, en su mercado de origen,
            cotiza en dólares “de afuera” — literalmente fuera de
            Argentina. Para que el precio en pesos del CEDEAR tenga
            sentido, el mercado lo arbitra constantemente contra esa acción
            original convertida al tipo de cambio que conecta pesos con
            dólares del exterior: el CCL. Es la misma lógica que ya viste
            en el glosario bajo{" "}
            <Link href="/glosario" className="font-medium text-brand hover:text-brand-hover">
              “Brecha CCL/MEP”
            </Link>
            : cuanto más se separan estas cotizaciones del dólar oficial,
            más se nota el “costo” de dolarizarse por esta vía.
          </p>
        </section>

        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            Los valores de estas cuatro cotizaciones cambian todos los días
            — para la cifra actualizada de MEP, CCL y la brecha contra el
            oficial, el dato en vivo está en el{" "}
            <Link href="/radar" className="font-medium text-brand hover:text-brand-hover">
              Radar de mercado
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
