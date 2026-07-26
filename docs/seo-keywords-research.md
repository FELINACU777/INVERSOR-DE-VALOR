# Investigación de keywords SEO — inversiondevalor

**Fecha:** 26/07/2026
**Alcance:** solo investigación y diagnóstico. No se modificó código ni copy del sitio — se respeta el backlog pre-SEO pendiente (puntos 2 a 9, ver `README.md` del proyecto y memoria del proyecto).
**Foco geográfico:** Argentina (inversores retail) como prioridad, con variantes regionales en español donde aplica.

## 1. Metodología

No hay conector de herramientas de keyword research (Ahrefs, SEMrush, Google Keyword Planner) conectado a este proyecto. La investigación se hizo por:

1. Búsquedas web sobre cada tema que toca el sitio (value investing, CEDEARs, carry trade, riesgo país, dólar MEP/CCL, análisis de balances, calculadora de interés compuesto, glosario financiero, cómo empezar a invertir).
2. Relevamiento de qué términos usan medios y competidores directos/indirectos (Cronista, Infobae, Rankia, Cocos Capital, Balanz, IOL, Rava, sitios de calculadoras financieras) para cada tema — como proxy de qué términos exactos busca la gente, a falta de datos de volumen de búsqueda reales.
3. Lectura completa del copy actual del sitio: `layout.tsx` (metadata global), `page.tsx` (home), `/analisis`, `/analisis/[slug]`, `/analisis/metodologia`, `/radar`, `/calculadoras`, `/glosario`, `data/glossary.ts`, navbar y footer.
4. Cruce manual: para cada cluster de keywords, ¿aparece en el sitio? ¿dónde? ¿con qué peso (H1, H2, texto de cuerpo, o ausente)?

**Limitación a tener en cuenta:** sin acceso a una herramienta real de volumen de búsqueda, las prioridades de esta investigación están basadas en qué tan seguido aparece cada término en fuentes periodísticas/educativas del rubro y en el sentido común del negocio (qué es top-of-funnel vs. qué es para un usuario ya convencido). Antes de invertir esfuerzo grande en un cluster, conviene validar con Google Search Console (una vez que el sitio tenga tráfico) o con Google Trends.

## 2. Clusters de keywords y cobertura actual

| Cluster | Términos de referencia | ¿Se usa en el sitio? | Dónde | Peso |
|---|---|---|---|---|
| Análisis fundamental | "análisis fundamental", "múltiplos", "PER", "EV/EBITDA", "ROE" | Sí | `/analisis`, `/analisis/metodologia`, home, glosario | Alto (H1/H2 + metadata) |
| **Value investing** | "value investing", "inversión en valor", "margen de seguridad" | Casi nulo | 1 mención suelta dentro de la definición de "Margen de seguridad" en el glosario | **Muy bajo** — llamativo porque es el concepto que le da nombre a la marca |
| **CEDEARs** | "qué son los CEDEARs", "cómo invertir en CEDEARs", "CEDEARs para principiantes" | Parcial | Solo como parte de "equivalente CEDEAR-MEP" en `/analisis/metodologia`, nunca explicado como tema propio | **Gap grande** — es uno de los términos con más guías nuevas publicadas en 2026 según la búsqueda |
| Dólar MEP / CCL / brecha cambiaria | "dólar MEP", "dólar CCL", "brecha cambiaria" | Sí | `/radar` (labels de las tarjetas: "Dólar MEP", "Dólar CCL", sublabels "Dólar bolsa", "Contado con liquidación"), glosario ("Brecha CCL/MEP") | Bueno, pero como texto de tarjeta (H3), no como H1/H2 de una sección propia |
| Riesgo país / EMBI | "riesgo país", "EMBI", "puntos básicos" | Sí | `/radar` (tarjeta + tabla de umbrales), glosario | Bueno |
| Carry trade | "carry trade", "bicicleta financiera" | Sí, con buen texto | `/calculadoras` (sección dedicada, explica tasa vs. devaluación) | Bueno en la página, pero **no está en el glosario** pese a tener sección propia |
| **Análisis de balances** | "cómo leer un balance", "análisis de balances", "interpretar un balance antes de invertir" | No | — | **Gap confirmado** — coincide con los puntos 4 y 5 del backlog pendiente |
| Interés compuesto | "calculadora de interés compuesto", "interés compuesto Argentina" | Sí | `/calculadoras` (H2 "Interés compuesto"), glosario | Bueno, aunque el `<title>` de la página es genérico ("Calculadoras financieras") y no repite la frase exacta de mayor búsqueda |
| **Cómo empezar a invertir / poca plata** | "cómo invertir en la bolsa argentina", "invertir con poca plata", "primeros pasos para invertir" | No | — | **Gap grande de top-of-funnel** — el sitio asume que el visitante ya sabe abrir cuenta comitente, elegir broker, etc. |
| Glosario financiero | "glosario financiero", "diccionario bursátil", términos sueltos (Beta, Drawdown, VIX, FCF Yield) | Sí | `/glosario` | Muy bueno — cobertura sólida de los términos que sí están cargados |
| **Preguntas frecuentes / FAQ** | formato FAQ (relevante para featured snippets / AEO) | No existe en ninguna página | — | **Gap** — coincide con el punto 3 del backlog pendiente |
| "Dólar hoy" / actualización en vivo | "dólar hoy", "riesgo país hoy", "cotización en vivo" | Dato sí, framing no | `/radar` actualiza cada 5 min pero el copy dice "El pulso macro, de un vistazo", nunca usa "hoy" ni "en vivo" en H1/metadata | **Oportunidad no explotada** — el dato en tiempo real ya existe, falta el framing que ese tipo de búsqueda usa |

## 3. Gaps priorizados

En orden de impacto potencial (volumen probable × qué tan alineado está con lo que el sitio ya ofrece):

1. **CEDEARs como tema propio.** Es, por lejos, el cluster con más contenido nuevo publicado por medios y brokers en 2026 ("guía completa 2026", "para principiantes"). El sitio ya menciona CEDEAR-MEP como unidad de precio en los reportes, pero nunca explica qué es, por qué importa para un inversor argentino, ni lo linkea a `/glosario` o `/analisis`. Es contenido que además calza con el punto 3 del backlog (ampliar el glosario).

2. **"Value investing" ausente pese a ser el nombre de la marca.** Ninguna página explica qué es el value investing ni por qué el sitio se llama así — ni el home, ni la meta description global, ni ninguna sección "sobre nosotros". Esto es tanto un gap de SEO (keyword de marca/categoría) como de storytelling.

3. **Análisis de balances.** Ya identificado en el backlog (puntos 4 y 5) — la investigación confirma que es un término real y buscado ("cómo leer un balance antes de invertir"), no solo una idea interna. Prioridad alta cuando se retome ese punto.

4. **Contenido "cómo empezar a invertir" / "con poca plata".** Es el escalón anterior a todo lo que el sitio ya hace bien (análisis, radar, calculadoras). Sin este contenido, el sitio compite solo por búsquedas de usuarios ya convencidos, perdiendo el tráfico de quien recién está averiguando si invertir le conviene. Encaja con el punto 6 del backlog ("revisar el texto general de la página") y podría ser parte de la ampliación del glosario/FAQ (punto 3).

5. **FAQs.** Confirmado como gap total. Buen fit con AEO (respuestas directas que Google/IA pueden citar) y con el punto 3 del backlog.

6. **Framing "en vivo / hoy" en `/radar`.** No requiere contenido nuevo, solo ajustar títulos y algún H2 para capturar intención de búsqueda inmediata ("riesgo país hoy", "dólar MEP hoy") que hoy families como Cronista y Río Negro dominan. Esto es edición de copy existente, no contenido nuevo — bajo esfuerzo, calza con el punto 6 del backlog.

7. **Carry trade y CEDEAR en el glosario.** Bajo esfuerzo: son dos entradas nuevas en una estructura que ya existe y ya funciona bien.

## 4. Qué NO tocar todavía

Esto es investigación, no implementación — ninguno de estos cambios se aplicó al código. Además, conviene esperar a que estén cerrados los puntos 2, 6, 7, 8 y 9 del backlog antes de tocar el copy de `/calculadoras`, `/radar` y la home, para no reescribir contenido que todavía va a cambiar de diseño o de lógica (esto es exactamente el motivo por el que decidiste pausar SEO en su momento).

Los gaps que **no dependen** de secciones en obras (glosario nuevo: CEDEAR, carry trade; contenido de "cómo empezar a invertir"; mención de value investing) se podrían adelantar sin pisar el trabajo pendiente, si en algún momento querés priorizar alguno puntualmente.

## 5. Fuentes consultadas

- [Cómo comprar acciones en Argentina 2026 — LiteFinance](https://www.litefinance.org/es/blog/for-beginners/como-comprar-acciones-en-argentina/)
- [Invertir en acciones argentinas — El Cronista](https://www.cronista.com/finanzas-mercados/invertir-en-acciones-argentinas-que-tener-en-cuenta-para-empezar-y-como-funcionan-los-dividendos/)
- [Análisis Fundamental — Academia Bursátil Argentina](https://www.academiabursatil.com.ar/analisis-fundamental)
- [Análisis fundamental: cómo evaluar una acción — Rankia Argentina](https://www.rankia.com.ar/blog/trading-argentina/7061690-que-analisis-fundamental-como-aplicarlo-inversiones)
- [Análisis Fundamental — Alfy Inversiones](https://alfyinversiones.com.ar/blog/analisis-fundamental-como-descubrir-si-una-accion-realmente-vale-lo-que-cuesta/)
- [¿Qué quieren saber los argentinos sobre el dólar? — El Cronista](https://www.cronista.com/informacion-gral/que-quieren-saber-los-argentinos-sobre-el-dolar-esto-fue-lo-mas-googleado-en-el-ultimo-mes/)
- [Dólar hoy — Diario Río Negro](https://www.rionegro.com.ar/economia/cotizaciones-dolar-hoy-precios-del-dolar-oficial-el-mep-y-el-ccl-este-viernes-24-de-julio-2026-4659350/)
- [Cedear: breve guía para inversores principiantes — Infobae](https://www.infobae.com/opinion/2023/03/11/cedear-breve-guia-para-inversores-principiantes/)
- [Guía para principiantes: cómo funcionan los CEDEARs — Revista Análisis](https://revistaanalisis.com.ar/notas/guia-para-principiantes-como-funcionan-los-cedears-y-por-que-2026-02-25/)
- [Cómo invertir en CEDEARs — El Cronista](https://www.cronista.com/finanzas-mercados/como-invertir-en-cedears-guia-completa-para-empezar-a-ganar-en-dolares-comprando-en-pesos/)
- [CEDEARs: guía completa 2026 — PRAGMA.investments](https://www.pragma.investments/blog/cedears-guia-completa-2026)
- [Inversión en valor — Wikipedia](https://es.wikipedia.org/wiki/Inversi%C3%B3n_en_valor)
- [¿Qué es el Value Investing? — El Club de Inversión](https://www.elclubdeinversion.com/que-es-el-value-investing/)
- [Qué es el riesgo país — Cocos Capital](https://cocos.capital/blog/que-es-el-riesgo-pais)
- [Qué es el Riesgo País y cómo se calcula — AAACI](https://aaaci.org.ar/que-es-el-riesgo-pais-y-como-se-calcula/)
- [¿Qué es el Carry Trade? — IProfesional/IProUp](https://www.iproup.com/finanzas/65584-que-es-el-carry-trade-como-hacerlo-y-cuales-son-sus-riesgos-y-beneficios)
- [¿Qué es el carry trade en Argentina? — Balanz Academy](https://balanz.com/balanz-academy/que-es-el-carry-trade-en-argentina/)
- [Calculadora de Interés Compuesto — interescompuesto.com.ar](https://interescompuesto.com.ar/)
- [Calculadora de interés compuesto — Servidos.ar](https://servidos.ar/calculadora-interes-compuesto)
- [La importancia de leer los balances — Dolarhoy.com](https://dolarhoy.com/herramientas-de-inversion/la-importancia-de-leer-los-balances-el-paso-clave-antes-de-invertir-en-la-bolsa-20267312500)
- [¿Cómo se lee un balance de una empresa antes de invertir? — Rankia](https://www.rankia.mx/blog/como-comenzar-invertir-bolsa/4277314-analisis-fundamental-lectura-balance-general)
- [Cómo empezar a invertir en Argentina desde cero — Segundo Enfoque](https://segundoenfoque.com/como-empezar-a-invertir-en-argentina-desde-cero-guia-para-principiantes-absolutos-2026)
- [Cómo empezar a invertir en bolsa en 2026 — Rankia](https://www.rankia.com/blog/bolsa-desde-cero/3800017-como-invertir-bolsa-siendo-principiante)
- [Glosario Completo de Términos Financieros — MiFinGuía](https://mifinguia.com/aprende/glosario-terminos-financieros-espanol/)
- [Diccionario financiero para principiantes — Ruta 67](https://www.ruta67.com/diccionario-financiero-principiantes/)
