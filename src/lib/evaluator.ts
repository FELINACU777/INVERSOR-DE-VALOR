/*
 * Motor de lógica del Radar de Mercado.
 *
 * Recibe el MarketSnapshot y genera conclusiones en texto de forma
 * automatizada, con un sentimiento semántico (positive / neutral / negative)
 * que la UI traduce a verde / ámbar / rojo.
 *
 * Las reglas son deliberadamente explícitas y umbrales legibles: la idea es
 * que un inversor novato pueda entender POR QUÉ el sistema concluye algo.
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
        `Con el VIX en ${fmt(ind.value)} el mercado opera en calma. Ojo: niveles muy bajos suelen reflejar complacencia; no es momento de relajar la gestión de riesgo.`
      );
    if (ind.value <= 25)
      return conclusion(
        ind,
        "neutral",
        `VIX en ${fmt(ind.value)}: volatilidad dentro del rango histórico normal (15–25). Sin señales de pánico ni de euforia.`
      );
    if (ind.value <= 35)
      return conclusion(
        ind,
        "negative",
        `VIX en ${fmt(ind.value)}: estrés elevado. Los mercados están cubriéndose; las caídas suelen ser más bruscas en este régimen.`
      );
    return conclusion(
      ind,
      "negative",
      `VIX en ${fmt(ind.value)}: pánico de mercado. Históricamente estos extremos coinciden con capitulaciones; máxima cautela con el apalancamiento.`
    );
  },

  brent: (ind) => {
    if (ind.value > 95)
      return conclusion(
        ind,
        "negative",
        `Brent en US$ ${fmt(ind.value)}: presión inflacionaria vía energía. Complica a los bancos centrales y a los países importadores.`
      );
    if (ind.value >= 70)
      return conclusion(
        ind,
        "neutral",
        `Brent en US$ ${fmt(ind.value)}: zona de equilibrio. Ni alivio inflacionario ni shock energético.`
      );
    return conclusion(
      ind,
      "positive",
      `Brent en US$ ${fmt(ind.value)}: energía barata que descomprime la inflación global, aunque puede señalar demanda débil.`
    );
  },

  spx: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 1)
      return conclusion(
        ind,
        "positive",
        `El S&P 500 sube ${fmt(pct)} % en la rueda: apetito por riesgo firme en renta variable estadounidense.`
      );
    if (pct < -1)
      return conclusion(
        ind,
        "negative",
        `El S&P 500 cae ${fmt(Math.abs(pct))} % en la rueda: toma de ganancias o aversión al riesgo. Revisar si el VIX acompaña el movimiento.`
      );
    return conclusion(
      ind,
      "neutral",
      `S&P 500 sin movimientos relevantes (${fmt(pct)} %). Mercado en pausa, atento a datos macro y resultados.`
    );
  },

  nasdaq: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 1.5)
      return conclusion(
        ind,
        "positive",
        `NASDAQ +${fmt(pct)} %: el sector tecnológico lidera. Suele indicar apetito por duration y activos de crecimiento.`
      );
    if (pct < -1.5)
      return conclusion(
        ind,
        "negative",
        `NASDAQ ${fmt(pct)} %: castigo a tecnología. Frecuente cuando suben las tasas largas; verificar el 10Y.`
      );
    return conclusion(
      ind,
      "neutral",
      `NASDAQ estable (${fmt(pct)} %): sin rotación agresiva hacia o desde el growth.`
    );
  },

  us10y: (ind) => {
    if (ind.value > 4.75)
      return conclusion(
        ind,
        "negative",
        `Tasa a 10 años en ${fmt(ind.value)} %: costo del dinero exigente que presiona valuaciones de acciones (baja el valor presente de flujos futuros).`
      );
    if (ind.value >= 3.5)
      return conclusion(
        ind,
        "neutral",
        `Tasa a 10 años en ${fmt(ind.value)} %: rango medio. La renta fija vuelve a competir con las acciones sin asfixiarlas.`
      );
    return conclusion(
      ind,
      "positive",
      `Tasa a 10 años en ${fmt(ind.value)} %: financiamiento barato, viento de cola para activos de riesgo (o señal de expectativa de recesión: mirar la curva).`
    );
  },

  us20y: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 0.7)
      return conclusion(
        ind,
        "positive",
        `TLT (bonos 20+ años) sube ${fmt(pct)} %: caen las tasas largas. Alivio para valuaciones de acciones de larga duración.`
      );
    if (pct < -0.7)
      return conclusion(
        ind,
        "negative",
        `TLT (bonos 20+ años) cae ${fmt(Math.abs(pct))} %: las tasas largas suben. Presión sobre growth e hipotecas.`
      );
    return conclusion(
      ind,
      "neutral",
      `Bonos largos estables: el tramo largo de la curva no está moviendo el mercado hoy.`
    );
  },

  btc: (ind) => {
    const pct = ind.changePct ?? 0;
    if (pct > 3)
      return conclusion(
        ind,
        "positive",
        `BTC +${fmt(pct)} % (US$ ${fmt(ind.value, 0)}): fuerte apetito especulativo. El cripto suele anticipar cambios en las condiciones de liquidez global.`
      );
    if (pct < -3)
      return conclusion(
        ind,
        "negative",
        `BTC ${fmt(pct)} % (US$ ${fmt(ind.value, 0)}): salida de los activos de mayor riesgo. Vigilar si contagia a tecnología.`
      );
    return conclusion(
      ind,
      "neutral",
      `BTC lateral en US$ ${fmt(ind.value, 0)}: sin señal direccional desde el mercado cripto.`
    );
  },

  "riesgo-pais": (ind) => {
    if (ind.value < 800)
      return conclusion(
        ind,
        "positive",
        `Riesgo país en ${fmt(ind.value, 0)} pb: Argentina en zona de acceso potencial a los mercados de deuda. Escenario constructivo para bonos soberanos y acciones locales.`
      );
    if (ind.value <= 1500)
      return conclusion(
        ind,
        "neutral",
        `Riesgo país en ${fmt(ind.value, 0)} pb: elevado pero no crítico. El mercado exige señales fiscales y de acumulación de reservas.`
      );
    return conclusion(
      ind,
      "negative",
      `Riesgo país en ${fmt(ind.value, 0)} pb: nivel de estrés severo, mercado descontando alta probabilidad de reestructuración.`
    );
  },

  qe: (ind) => {
    const change = ind.change ?? 0;
    if (ind.stale)
      return conclusion(
        ind,
        "neutral",
        `Balance de la Fed ≈ US$ ${fmt(ind.value, 0)} bn (dato de referencia). Configurar FRED_API_KEY para lectura en vivo de la liquidez.`
      );
    if (change > 5)
      return conclusion(
        ind,
        "positive",
        `La Fed expandió su balance en US$ ${fmt(change, 0)} bn en la semana: inyección de liquidez, históricamente favorable para activos de riesgo.`
      );
    if (change < -5)
      return conclusion(
        ind,
        "negative",
        `La Fed contrajo su balance en US$ ${fmt(Math.abs(change), 0)} bn (QT): drenaje de liquidez que suele actuar como freno para el mercado.`
      );
    return conclusion(
      ind,
      "neutral",
      `Balance de la Fed estable en US$ ${fmt(ind.value, 0)} bn: la liquidez no está empujando en ninguna dirección.`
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
    canje !== null ? ` El canje CCL/MEP es de ${fmt(canje, 1)} %.` : "";

  if (brecha < 10)
    return {
      indicatorId: "brecha",
      title: "Brecha cambiaria",
      sentiment: "positive",
      text: `Brecha CCL/oficial de ${fmt(brecha, 1)} %: expectativas de devaluación contenidas y menor distorsión de precios relativos.${canjeTxt}`,
    };
  if (brecha <= 30)
    return {
      indicatorId: "brecha",
      title: "Brecha cambiaria",
      sentiment: "neutral",
      text: `Brecha CCL/oficial de ${fmt(brecha, 1)} %: zona de alerta moderada. El mercado descuenta cierta corrección cambiaria.${canjeTxt}`,
    };
  return {
    indicatorId: "brecha",
    title: "Brecha cambiaria",
    sentiment: "negative",
    text: `Brecha CCL/oficial de ${fmt(brecha, 1)} %: fuerte desconfianza en el tipo de cambio oficial, típico preludio de correcciones bruscas.${canjeTxt}`,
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
      text: `Clima de mercado adverso: ${neg} de ${total} señales en rojo. Prioridad a la preservación de capital sobre la búsqueda de retorno.`,
    };
  if (pos / total >= 0.5)
    return {
      sentiment: "positive",
      text: `Clima de mercado constructivo: ${pos} de ${total} señales en verde. Contexto favorable, sin olvidar la diversificación.`,
    };
  return {
    sentiment: "neutral",
    text: `Clima de mercado mixto: ${pos} señales positivas y ${neg} negativas sobre ${total}. Escenario de transición; conviene esperar confirmaciones.`,
  };
}
