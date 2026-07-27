import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { Disclaimer } from "@/components/ui/disclaimer";
import { CompoundingChart } from "@/components/glosario/compounding-chart";

export const metadata: Metadata = {
  title: "Cómo empezar a invertir en Argentina",
  description:
    "Ahorrar no alcanza cuando la inflación le gana a tu plata guardada. Esto es lo mínimo que necesitás saber antes de dar el primer paso.",
};

export default function ComoEmpezarAInvertirPage() {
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
          kicker="Primeros pasos"
          title="Por qué invertir (y qué necesitás para hacerlo en Argentina)"
          description="Ahorrar no alcanza cuando la inflación le gana a tu plata guardada. Esto es lo mínimo que necesitás saber antes de dar el primer paso."
        />
      </div>

      <div className="mt-10 space-y-10">
        <section>
          <p className="text-[15px] leading-relaxed text-muted">
            Guardar plata “quieta” —en el colchón o en una caja de ahorro
            sin remunerar— no la protege: si la inflación anual es más alta
            que el rendimiento de donde la tenés, cada mes podés comprar
            menos con la misma cantidad de pesos. Invertir es, ante todo,
            una defensa: buscar que tu capital rinda por encima de lo que
            la inflación le saca.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Después de esa primera razón viene la segunda, más de largo
            plazo: el interés compuesto. Cuando reinvertís lo que ganás, no
            cobrás intereses solo sobre tu capital inicial sino también
            sobre las ganancias anteriores, y esa base creciente es lo que
            hace que el capital se multiplique con el tiempo en vez de
            crecer en línea recta. Por eso importa más empezar —aunque sea
            con poco— que esperar a tener “suficiente” plata para arrancar.
          </p>
        </section>

        <section>
          <h2 className="mb-4 font-serif text-lg font-medium tracking-tight">
            La diferencia, en números
          </h2>
          <CompoundingChart />
        </section>

        <section>
          <h2 className="mb-3 font-serif text-lg font-medium tracking-tight">
            Qué necesitás para invertir en el mercado argentino
          </h2>
          <p className="text-[15px] leading-relaxed text-muted">
            En términos generales, para operar en la Bolsa argentina
            necesitás:
          </p>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-3 text-[15px] leading-relaxed text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
              <span>
                Una <strong className="text-foreground">cuenta comitente</strong>,
                el equivalente a una cuenta bancaria pero para comprar y
                vender activos financieros. Se abre en cualquier sociedad de
                bolsa o agente autorizado y regulado por la{" "}
                <strong className="text-foreground">CNV</strong> (Comisión
                Nacional de Valores), el organismo que controla que el
                intermediario esté habilitado para operar.
              </span>
            </li>
            <li className="flex gap-3 text-[15px] leading-relaxed text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
              <span>
                Documentación básica de identidad y, según el intermediario,
                una declaración de perfil de inversor, para que te ofrezcan
                productos acordes a tu tolerancia al riesgo.
              </span>
            </li>
            <li className="flex gap-3 text-[15px] leading-relaxed text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
              <span>
                Capital inicial: no hace falta una suma grande. La mayoría
                de los instrumentos que vas a ver en la próxima guía —sobre
                todo los CEDEARs— se pueden comprar en fracciones pequeñas.
              </span>
            </li>
            <li className="flex gap-3 text-[15px] leading-relaxed text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
              <span>
                Un plan, aunque sea simple: cuánto vas a aportar, con qué
                frecuencia y con qué horizonte de tiempo. Aportar una suma
                fija de forma periódica, sin importar si el mercado sube o
                baja ese mes, es la forma más habitual de arrancar sin
                necesitar acertar el “mejor momento” para comprar.
              </span>
            </li>
          </ul>
          <p className="mt-5 text-[15px] leading-relaxed text-muted">
            Con la cuenta abierta, el siguiente paso es entender qué podés
            comprar con ella — de eso trata la guía de{" "}
            <Link
              href="/glosario/tipos-de-instrumentos"
              className="font-medium text-brand hover:text-brand-hover"
            >
              tipos de instrumentos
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
