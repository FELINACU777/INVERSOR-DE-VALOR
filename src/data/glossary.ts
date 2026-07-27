import type { GlossaryTerm } from "@/lib/types";

/**
 * Glosario financiero en lenguaje sencillo.
 * A futuro esta lista puede migrar a una tabla `glossary` en Supabase.
 */
export const GLOSSARY: GlossaryTerm[] = [
  {
    term: "Beta",
    category: "Riesgo",
    short: "Cuánto se mueve una acción cuando se mueve el mercado.",
    explanation:
      "La Beta mide la sensibilidad de un activo respecto del mercado. Una Beta de 1 significa que se mueve igual que el índice; 1,5 significa que amplifica los movimientos un 50 % (sube más en las buenas y cae más en las malas); 0,5 significa que es más tranquilo que el mercado.",
    example:
      "Si el S&P 500 cae 2 % y tu acción tiene Beta 1,5, es esperable que caiga alrededor de 3 %.",
  },
  {
    term: "Drawdown",
    category: "Riesgo",
    short: "La peor caída desde un máximo hasta el fondo siguiente.",
    explanation:
      "El drawdown mide cuánto retrocedió una inversión desde su punto más alto antes de recuperarse. Es la métrica más honesta del dolor que soportarías: un activo con drawdown máximo de 50 % te habría hecho perder la mitad del capital en el peor momento.",
    example:
      "Compraste a $100, subió a $150 y luego cayó a $90: el drawdown es del 40 % (de 150 a 90).",
  },
  {
    term: "FCF Yield",
    category: "Valuación",
    short: "Cuánta caja libre genera la empresa por cada peso que pagás.",
    explanation:
      "El Free Cash Flow Yield divide el flujo de caja libre (la plata que realmente queda después de operar e invertir) por la capitalización bursátil. Un FCF Yield del 8 % significa que la empresa genera 8 centavos de caja real por cada peso invertido en la acción. Cuanto más alto, más 'barata' en términos de caja.",
    example:
      "Una empresa que vale $1.000 M en bolsa y genera $80 M de caja libre al año tiene un FCF Yield del 8 %.",
  },
  {
    term: "Brecha CCL/MEP",
    category: "Argentina",
    short: "La distancia entre los dólares financieros y el oficial.",
    explanation:
      "En Argentina conviven varios tipos de cambio. El MEP y el CCL son dólares 'financieros' que se obtienen comprando y vendiendo bonos o acciones. La brecha es el porcentaje que separa a estos dólares del oficial: cuando se agranda, el mercado desconfía del tipo de cambio oficial y suele anticipar correcciones.",
    example:
      "Oficial a $1.000 y CCL a $1.300 → brecha del 30 %. La diferencia entre CCL y MEP se llama 'canje'.",
  },
  {
    term: "PER (P/E)",
    category: "Valuación",
    short: "Cuántos años de ganancias pagás por la empresa.",
    explanation:
      "El Price-to-Earnings divide el precio de la acción por la ganancia anual por acción. Un PER de 15 significa que, si la ganancia se mantiene constante, tardarías 15 años en recuperar tu inversión vía utilidades. Sirve para comparar contra el sector y contra el propio historial de la empresa, no como número absoluto.",
    example:
      "Acción a $300 con ganancia por acción de $20 → PER 15. Un PER 8 puede indicar ganga… o un negocio en declive.",
  },
  {
    term: "EV/EBITDA",
    category: "Valuación",
    short: "Precio 'total' de la empresa contra su resultado operativo.",
    explanation:
      "El Enterprise Value (capitalización + deuda − caja) dividido por el EBITDA (resultado antes de intereses, impuestos y amortizaciones). Es más justo que el PER para comparar empresas con distinto endeudamiento, porque incorpora la deuda al precio. En general, menos de 8x se considera moderado y más de 12x, exigente (varía por industria).",
    example:
      "Dos empresas con el mismo PER pueden tener EV/EBITDA muy distintos si una está endeudada y la otra no.",
  },
  {
    term: "ROE",
    category: "Calidad",
    short: "Qué rentabilidad saca la empresa al capital de los accionistas.",
    explanation:
      "El Return on Equity divide la ganancia neta por el patrimonio neto. Mide qué tan eficiente es el management para generar utilidades con la plata de los accionistas. Un ROE sostenido arriba del 15 % suele indicar un negocio de calidad, aunque hay que verificar que no esté inflado por deuda excesiva.",
    example:
      "Patrimonio de $500 M y ganancia de $100 M → ROE del 20 %.",
  },
  {
    term: "VIX",
    category: "Macro",
    short: "El 'índice del miedo' de Wall Street.",
    explanation:
      "El VIX mide la volatilidad que el mercado de opciones espera para el S&P 500 en los próximos 30 días. Por debajo de 15 indica calma (a veces complacencia); entre 15 y 25, normalidad; por encima de 30, miedo; y por encima de 40, pánico. Suele dispararse en las crisis y hundirse en los mercados alcistas tranquilos.",
    example:
      "En marzo de 2020 (COVID) el VIX superó 80. En mercados alcistas tranquilos ronda 12–14.",
  },
  {
    term: "Riesgo país",
    category: "Argentina",
    short: "El sobrecosto que paga un país por endeudarse.",
    explanation:
      "El EMBI mide, en puntos básicos (100 pb = 1 %), cuánta tasa extra exigen los inversores a los bonos de un país respecto de los bonos de EE. UU. Un riesgo país de 1.000 pb significa que, si EE. UU. paga 4 %, el país debe ofrecer 14 % para conseguir financiamiento.",
    example:
      "Con riesgo país debajo de ~800 pb, un país suele recuperar acceso a los mercados voluntarios de deuda.",
  },
  {
    term: "Interés compuesto",
    category: "Fundamentos",
    short: "Ganar intereses sobre los intereses ya ganados.",
    explanation:
      "Cuando reinvertís los rendimientos, el capital crece de forma exponencial y no lineal: cada período generás intereses sobre una base más grande. Es el motor matemático de la inversión de largo plazo, y la razón por la que empezar temprano importa más que empezar con mucho.",
    example:
      "$1.000 al 8 % anual son $1.080 al año 1, pero $4.660 al año 20 — sin aportar un peso más.",
  },
  {
    term: "QE / QT",
    category: "Macro",
    short: "La 'impresora' de los bancos centrales (y su reversa).",
    explanation:
      "Quantitative Easing: el banco central compra bonos e inyecta liquidez en el sistema, lo que suele empujar al alza los activos de riesgo. Quantitative Tightening es el proceso inverso: retira liquidez dejando vencer bonos, y suele actuar como freno. El tamaño del balance de la Fed es el termómetro más seguido.",
    example:
      "Entre 2020 y 2022 la Fed duplicó su balance (QE) y las acciones volaron; en 2022 arrancó el QT y el mercado corrigió.",
  },
  {
    term: "Margen de seguridad",
    category: "Fundamentos",
    short: "Comprar con descuento sobre el valor que calculaste.",
    explanation:
      "Concepto central del value investing (Graham/Buffett): como toda valuación tiene errores, solo conviene comprar cuando el precio de mercado está claramente por debajo del valor intrínseco estimado. Ese descuento es el colchón que te protege si tu análisis resulta demasiado optimista.",
    example:
      "Si valuás una empresa en $100 por acción, comprar a $70 te da un margen de seguridad del 30 %.",
  },
  {
    term: "CEDEAR",
    category: "Argentina",
    short: "Certificado que te da exposición a una acción extranjera, comprado en pesos.",
    explanation:
      "Certificado de Depósito Argentino: representa una o varias acciones de una empresa extranjera (Apple, Amazon, Coca-Cola…) depositadas en el exterior, pero cotiza y se opera en pesos en la Bolsa local, sin sacar dólares del país. Cada CEDEAR tiene un 'ratio' de conversión respecto de la acción real, y su precio en pesos se arbitra contra esa acción convertida al dólar CCL — por eso sube cuando sube la acción de origen o cuando se devalúa el peso vía CCL.",
    example:
      "Un CEDEAR con ratio 10:1 significa que necesitás 10 CEDEARs para equivaler a una acción real de la empresa. Si esa acción cotiza a USD 100, cada CEDEAR debería valer cerca de USD 10 convertidos a pesos al dólar CCL vigente.",
  },
  {
    term: "Carry trade",
    category: "Argentina",
    short: "Pasarse a pesos para ganar tasa y volver a dólares con la diferencia.",
    explanation:
      "Estrategia que consiste en vender dólares, invertir esos pesos en instrumentos de tasa (Lecaps, plazo fijo, bonos CER) durante un período, y recomprar dólares al final. Deja ganancia en dólares solo si la tasa en pesos le gana a la devaluación del dólar oficial durante ese mismo período; si el dólar sube más rápido que la tasa, la operación pierde en vez de ganar. Por eso se la conoce también como 'bicicleta financiera'.",
    example:
      "Con una tasa mensual del 4 % en pesos y una devaluación del 2 % mensual, el carry trade deja una ganancia neta cercana al 2 % mensual en dólares — pero si el dólar sube 5 % ese mes, la operación termina en pérdida.",
  },
];

export const GLOSSARY_CATEGORIES = [
  ...new Set(GLOSSARY.map((t) => t.category)),
];
