import Link from "next/link";
import { ArrowRight, Calculator, Radar } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

/**
 * Sección debajo de "Cómo funciona": invita a crear una cuenta mostrando 3
 * herramientas concretas de la plataforma (no un listado genérico de
 * secciones — esa grilla la sacamos del home, ver HowItWorks). Mismo
 * formato visual que HowItWorks (kicker + título + 3 columnas + CTA) para
 * que se sienta parte del mismo bloque narrativo, no una sección aparte.
 *
 * Las 3 tarjetas son descriptivas, no links: la única acción de esta
 * sección es el CTA de crear cuenta, para no competir con salidas
 * alternativas justo al lado del botón principal.
 */
const FEATURES = [
  {
    icon: Radar,
    title: "Radar de mercado",
    description:
      "VIX, S&P 500, riesgo país y brecha cambiaria en vivo, con conclusiones automáticas para entender qué está pasando.",
  },
  {
    icon: Calculator,
    title: "Calculadoras",
    description:
      "Simulá interés compuesto con aportes propios o el resultado de un carry trade en pesos, con tus números.",
  },
  {
    icon: null,
    title: "Glosario",
    description:
      "Términos financieros complejos explicados en lenguaje simple, de la A a la Z.",
  },
] as const;

export function AccountCta() {
  return (
    <Reveal as="section" className="py-16">
      <div className="mb-10 max-w-xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Tu cuenta gratis
        </p>
        <h2 className="mt-1.5 font-serif text-[26px] font-medium tracking-tight sm:text-[30px]">
          Creá tu cuenta y accedé a todas nuestras herramientas
        </h2>
      </div>

      <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
        {FEATURES.map((feature) => (
          <div key={feature.title}>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f3ece0] text-brand">
              {feature.icon ? (
                <feature.icon className="h-4.5 w-4.5" aria-hidden />
              ) : (
                <span className="font-mono text-[13px] font-semibold" aria-hidden>
                  A–Z
                </span>
              )}
            </div>
            <h3 className="mt-3 font-serif text-[18px] font-semibold tracking-tight">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5a6168]">
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href="/registro"
          className="inline-flex items-center gap-2 rounded-[3px] bg-ink px-[22px] py-3 text-[14px] font-semibold text-background transition-all hover:-translate-y-px hover:bg-brand"
        >
          Crear cuenta gratis
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </Reveal>
  );
}
