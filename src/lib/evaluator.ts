/*
 * Motor de lógica del Radar de Mercado.
 *
 * Recibe el MarketSnapshot y genera conclusiones en texto de forma
 * automatizada, con un sentimiento semántico (positive / neutral / negative)
 * que la UI traduce a verde / ámbar / rojo.
 *
 * Las reglas son deliberadamente explícitas y umbrales legibles: la idea es
 * que un inversor novato pueda entender POR QUÉ el sistema concluye algo.
 * Por eso los textos no asumen que el lector sabe qué es cada indicador:
 * cada conclusión se explica a sí misma, sin necesitar leer las otras.
 */

import type {
  MarketConclusion,
  MarketIndicator,
  MarketSnapshot,
  Sentiment,
} from "@/lib/types";
import { fmt } from "@/lib/utils";

type Rule = (
  indicator: MarketIndicator,
  snapshot: MarketSnapshot
) => MarketConclusion | null;

function conclusion(
  indicator: MarketIndicator,
  sentiment: Sentiment,
  text: string
): MarketConclusion {
  return { indicatorId: indicator.id, title: indicator.label, sentiment, text };
}

const RULES: Record<string, Rule> = {
  vix: (ind) => {
    if (ind.value < 15)
      return conclusion(
        ind,
        "positive",
        `El VIX está en ${fmt(ind.value)}, un nivel bajo: significa que los inversores están tranquilos y no esperan grandes sobresaltos. Cuidado igual: cuando todos están relajados es cuando suelen aparecer las sorpresas, así que no bajes la guardia con el riesgo que tomás.`
      );
    if (ind.value <= 25)
      return conclusion(
        ind,
        "neutral",
        `El VIX está en ${fmt(ind.value)}, dentro de lo normal (15 a 25). No hay señales de pánico ni de euforia: el mercado está en un nivel de nerviosismo habitual.`
      );
    if (ind.value <= 35)
      return conclusion(
        ind,
        "negative",
        `El VIX está en ${fmt(ind.value)}, en zona de estrés. Los inversores se están cubriendo ante la incertidumbre, y en este contexto las caídas del mercado suelen ser más bruscas de lo normal.`
      );
    return conclusion(
      ind,
      "negative",
      `El VIX está en ${fmt(ind.value)}, en pánico. Estos niveles tan altos históricamente coinciden con los peores momentos de las crisis — es un contexto para extremar la cautela, sobre todo si estás usando apalancamiento (deuda para invertir).`
    );
  },

  brent: (ind) => {
    if (ind.value > 95)
      return conclusion(
        ind,
        "negative",
        `El petróleo (Brent) cotiza en US$ ${fmt(ind.value)}, un nivel alto. La energía cara empuja la inflación hacia arriba en todo el mundo, lo que complica a los bancos centrales y golpea más a los países que importan petróleo, como Argentina.`
      );
    if (ind.value >= 70)
      return conclusion(
        ind,
        "neutral",
        `El petróleo (Brent) cotiza en US$ ${fmt(ind.value)}, en una zona intermedia: ni alivia ni presiona la inflación de forma relevante.`
      );
    return conclusion(
      ind,
      "positive",
      `El petróleo (Brent) cotiza en US$ ${fmt(ind.value)}, un nivel bajo. La energía barata ayuda a bajar la inflación global, aunque a veces un precio tan bajo es señal de que la demanda mundial viene floja.`
    );
  },

  spx: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 1)
      return conclusion(
        ind,
        "positive",
        `El S&P 500 (el índice con las 500 empresas más grandes de EE. UU.) sube ${fmt(pct)} % hoy: los inversores están comprando acciones con confianza.`
      );
    if (pct < -1)
      return conclusion(
        ind,
        "negative",
        `El S&P 500 cae ${fmt(Math.abs(pct))} % hoy: puede ser que estén tomando ganancias o que haya más miedo en el mercado. Conviene mirar también el VIX para saber si el nerviosismo acompaña esta caída.`
      );
    return conclusion(
      ind,
      "neutral",
      `El S&P 500 se mueve poco hoy (${fmt(pct)} %): el mercado está tranquilo, a la espera de novedades económicas o de resultados de empresas.`
    );
  },

  nasdaq: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 1.5)
      return conclusion(
        ind,
        "positive",
        `El NASDAQ (el índice de las empresas tecnológicas) sube ${fmt(pct)} % hoy: las acciones de tecnología y crecimiento lideran la suba. Suele pasar cuando los inversores esperan que las tasas de interés bajen.`
      );
    if (pct < -1.5)
      return conclusion(
        ind,
        "negative",
        `El NASDAQ cae ${fmt(Math.abs(pct))} % hoy: las tecnológicas están sufriendo. Esto es frecuente cuando suben las tasas de interés a largo plazo — vale la pena mirar el indicador de la tasa a 10 años para confirmarlo.`
      );
    return conclusion(
      ind,
      "neutral",
      `El NASDAQ se mueve poco hoy (${fmt(pct)} %): sin cambios grandes en el ánimo hacia las empresas de tecnología.`
    );
  },

  us10y: (ind) => {
    if (ind.value > 4.75)
      return conclusion(
        ind,
        "negative",
        `La tasa del bono de EE. UU. a 10 años está en ${fmt(ind.value)} %, un nivel alto. Cuando pedir dinero prestado cuesta más caro, las ganancias futuras de las empresas valen menos hoy — un contexto que suele presionar a la baja a las acciones.`
      );
    if (ind.value >= 3.5)
      return conclusion(
        ind,
        "neutral",
        `La tasa del bono de EE. UU. a 10 años está en ${fmt(ind.value)} %, en un rango intermedio. Ni castiga ni favorece especialmente a las acciones: los bonos vuelven a ser una alternativa razonable sin asfixiar a la renta variable.`
      );
    return conclusion(
      ind,
      "positive",
      `La tasa del bono de EE. UU. a 10 años está en ${fmt(ind.value)} %, un nivel bajo. Pedir prestado sale barato, lo que suele ser positivo para las acciones — aunque a veces una tasa tan baja también refleja que el mercado espera una desaceleración económica.`
    );
  },

  us20y: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 0.7)
      return conclusion(
        ind,
        "positive",
        `El precio de los bonos largos de EE. UU. (20 años o más) sube ${fmt(pct)} % hoy, lo que significa que sus tasas de interés bajaron. Es un alivio para las acciones, sobre todo las de empresas de crecimiento, que valen más cuando el "costo del dinero" es más bajo.`
      );
    if (pct < -0.7)
      return conclusion(
        ind,
        "negative",
        `El precio de los bonos largos de EE. UU. cae ${fmt(Math.abs(pct))} % hoy, lo que significa que sus tasas de interés subieron. Esto suele presionar a las acciones de crecimiento y también encarece cosas como las hipotecas.`
      );
    return conclusion(
      ind,
      "neutral",
      `Los bonos largos de EE. UU. se mantienen estables hoy: sin cambios relevantes en las tasas de interés a largo plazo.`
    );
  },

  btc: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 3)
      return conclusion(
        ind,
        "positive",
        `El Bitcoin sube ${fmt(pct)} % hoy (US$ ${fmt(ind.value, 0)}): hay ganas de tomar riesgo en el mercado. El cripto suele moverse antes que el resto cuando cambian las condiciones de liquidez global, así que puede ser una señal temprana.`
      );
    if (pct < -3)
      return conclusion(
        ind,
        "negative",
        `El Bitcoin cae ${fmt(Math.abs(pct))} % hoy (US$ ${fmt(ind.value, 0)}): los inversores están saliendo de los activos más riesgosos. Vale la pena mirar si esto se traslada también a las acciones tecnológicas.`
      );
    return conclusion(
      ind,
      "neutral",
      `El Bitcoin se mueve poco hoy (US$ ${fmt(ind.value, 0)}): sin una dirección clara desde el mercado cripto.`
    );
  },

  "riesgo-pais": (ind) => {
    if (ind.value < 800)
      return conclusion(
        ind,
        "positive",
        `El riesgo país está en ${fmt(ind.value, 0)} puntos: es el "extra" que le exigirían a Argentina para prestarle plata en vez de a EE. UU. Con este nivel, el país se acerca a poder volver a financiarse en los mercados internacionales — un escenario favorable para los bonos argentinos y las acciones locales.`
      );
    if (ind.value <= 1500)
      return conclusion(
        ind,
        "neutral",
        `El riesgo país está en ${fmt(ind.value, 0)} puntos: alto, pero no en zona crítica. El mercado todavía quiere ver más señales fiscales sólidas y que suban las reservas del Banco Central.`
      );
    return conclusion(
      ind,
      "negative",
      `El riesgo país está en ${fmt(ind.value, 0)} puntos, un nivel de estrés muy alto: el mercado le está poniendo bastante probabilidad a que Argentina tenga que renegociar su deuda de nuevo.`
    );
  },
};

/** Regla especial: brecha cambiaria, usa los dólares crudos del snapshot. */
function brechaConclusion(snapshot: MarketSnapshot): MarketConclusion | null {
  const { oficial, ccl, mep } = snapshot.dolares;
  if (oficial === null || ccl === null) return null;

  const brecha = ((ccl - oficial) / oficial) * 100;
  const canje = mep !== null ? ((ccl - mep) / mep) * 100 : null;
  const canjeTxt =
    canje !== null
      ? ` El "canje" (la diferencia entre el CCL y el MEP) es de ${fmt(canje, 1)} %.`
      : "";

  if (brecha < 10)
    return {
      indicatorId: "brecha",
      title: "Brecha cambiaria",
      sentiment: "positive",
      text: `La brecha entre el dólar CCL y el oficial es de ${fmt(brecha, 1)} %: baja. El mercado no espera una devaluación fuerte del dólar oficial en el corto plazo, y hay menos distorsión de precios en la economía.${canjeTxt}`,
    };
  if (brecha <= 30)
    return {
      indicatorId: "brecha",
      title: "Brecha cambiaria",
      sentiment: "neutral",
      text: `La brecha entre el dólar CCL y el oficial es de ${fmt(brecha, 1)} %: una zona de alerta moderada. El mercado le pone algo de probabilidad a una corrección del tipo de cambio oficial.${canjeTxt}`,
    };
  return {
    indicatorId: "brecha",
    title: "Brecha cambiaria",
    sentiment: "negative",
    text: `La brecha entre el dólar CCL y el oficial es de ${fmt(brecha, 1)} %: alta. Es señal de que el mercado desconfía bastante del dólar oficial, algo que históricamente suele preceder correcciones cambiarias bruscas.${canjeTxt}`,
  };
}

/**
 * Función evaluadora principal: recorre los indicadores, aplica la regla de
 * cada uno y agrega un diagnóstico general del clima de mercado.
 */
export function evaluateMarket(snapshot: MarketSnapshot): MarketConclusion[] {
  const conclusions: MarketConclusion[] = [];

  for (const indicator of snapshot.indicators) {
    const rule = RULES[indicator.id];
    if (!rule) continue;
    const result = rule(indicator, snapshot);
    if (result) conclusions.push(result);
  }

  const brecha = brechaConclusion(snapshot);
  if (brecha) conclusions.push(brecha);

  return conclusions;
}

/** Diagnóstico general: agrega el balance de señales en una frase. */
export function overallDiagnosis(conclusions: MarketConclusion[]): {
  sentiment: Sentiment;
  text: string;
} {
  const pos = conclusions.filter((c) => c.sentiment === "positive").length;
  const neg = conclusions.filter((c) => c.sentiment === "negative").length;
  const total = conclusions.length || 1;

  if (neg / total >= 0.4)
    return {
      sentiment: "negative",
      text: `El clima de mercado es adverso: ${neg} de ${total} señales están en rojo. En este contexto, priorizar cuidar el capital por sobre buscar más rentabilidad.`,
    };
  if (pos / total >= 0.5)
    return {
      sentiment: "positive",
      text: `El clima de mercado es favorable: ${pos} de ${total} señales están en verde. Es un contexto positivo, aunque nunca hay que dejar de diversificar.`,
    };
  return {
    sentiment: "neutral",
    text: `El clima de mercado es mixto: ${pos} señales positivas y ${neg} negativas de ${total} en total. Es un momento de transición — conviene esperar más confirmaciones antes de tomar decisiones grandes.`,
  };
}
