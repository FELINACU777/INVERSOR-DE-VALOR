# Borrador de contenido — 4 páginas nuevas de /glosario

**Estado:** borrador para tu revisión. Nada de esto está todavía en el código. Ajustá lo que quieras (tono, longitud, precisión de algún dato) antes de que pase al paso 2 (armar los componentes visuales) y al paso 3 (páginas en Next.js).

Cada bloque incluye: kicker/título/descripción (mismo patrón que usa `SectionHeader` en el resto del sitio), el texto de la página, y entre corchetes `[VISUAL: ...]` dónde va el gráfico y qué muestra.

---

## 1. `/glosario/value-investing` — "Nuestra filosofía"

**Kicker:** Nuestra filosofía
**Título:** Qué es el value investing (y por qué nos llamamos así)
**Descripción corta (meta/SectionHeader):** El value investing no es una moda: es una forma de analizar empresas que tiene casi un siglo y que sigue siendo la base de este sitio.

### Texto

El value investing (inversión en valor) parte de una idea simple: el precio de una acción en un momento dado no siempre refleja lo que esa empresa realmente vale. El trabajo del inversor es estimar ese valor real —el "valor intrínseco"— y comprar solo cuando el precio de mercado está claramente por debajo, dejando un colchón de seguridad para cuando el análisis se equivoca.

La idea nace formalmente en 1934, cuando Benjamin Graham y David Dodd publican *Security Analysis*, un libro escrito a la sombra del Crac del 29, cuando gran parte del mercado invertía a partir de rumores y no de números. Graham propuso lo contrario: mirar los estados financieros, calcular un valor razonable y exigir un margen de seguridad antes de comprar. En 1949 resumió esas ideas para el público general en *El inversor inteligente*.

Su alumno más conocido en Columbia fue un joven Warren Buffett, que trabajó unos años directamente con Graham antes de aplicar y evolucionar esas ideas —primero buscando empresas baratas a cualquier costo, después (con la influencia de Charlie Munger) prefiriendo "una empresa excelente a un precio razonable" antes que una empresa mediocre muy barata. Ese giro es el que terminó de convertir a Berkshire Hathaway en uno de los vehículos de inversión más longevos del mundo.

[VISUAL: línea de tiempo horizontal simple — 1934 (Security Analysis) → 1949 (El inversor inteligente) → años 50 (Buffett estudia con Graham) → 1965 (Buffett toma el control de Berkshire Hathaway) → hoy. Estilo: mismo lenguaje visual que el resto del sitio (tipografía mono para las fechas, línea con marcadores), sin fotos de las personas.]

Nada de esto es un dato de color: es el criterio que usamos en cada reporte de `/analisis`. Cuando ves "margen de seguridad" en un informe, viene directo de esta idea — podés ver la definición corta en el [Glosario](/glosario).

---

## 2. `/glosario/como-empezar-a-invertir` — "La importancia de invertir"

**Kicker:** Primeros pasos
**Título:** Por qué invertir (y qué necesitás para hacerlo en Argentina)
**Descripción corta:** Ahorrar no alcanza cuando la inflación le gana a tu plata guardada. Esto es lo mínimo que necesitás saber antes de dar el primer paso.

### Texto

Guardar plata "quieta" —en el colchón o en una caja de ahorro sin remunerar— no la protege: si la inflación anual es más alta que el rendimiento de donde la tenés, cada mes podés comprar menos con la misma cantidad de pesos. Invertir es, ante todo, una defensa: buscar que tu capital rinda por encima de lo que la inflación te saca.

Después de esa primera razón viene la segunda, más de largo plazo: el interés compuesto. Cuando reinvertís lo que ganás, no cobrás intereses solo sobre tu capital inicial sino también sobre las ganancias anteriores, y esa base creciente es lo que hace que el capital se multiplique con el tiempo en vez de crecer en línea recta. Por eso importa más *empezar* —aunque sea con poco— que esperar a tener "suficiente" plata para arrancar.

[VISUAL: gráfico de crecimiento por interés compuesto, mismo estilo que usa la calculadora — dos curvas superpuestas (capital sin reinvertir vs. capital reinvertido) para que se note la diferencia a 10-20 años. Debajo, link directo a `/calculadoras` para que el lector lo simule con sus propios números.]

### Qué necesitás para invertir en el mercado argentino

En términos generales, para operar en la Bolsa argentina necesitás:

- Una **cuenta comitente**, que es el equivalente a una cuenta bancaria pero para comprar y vender activos financieros. La abrís en cualquier sociedad de bolsa o agente autorizado y regulado por la **CNV** (Comisión Nacional de Valores) — es el organismo que controla que el broker esté habilitado para operar.
- Documentación básica de identidad y, según el broker, una declaración de perfil de inversor (para que te ofrezcan productos acordes a tu tolerancia al riesgo).
- Capital inicial: no hace falta una suma grande. La mayoría de los instrumentos que vas a ver en la próxima guía —sobre todo los CEDEARs— se pueden comprar en fracciones pequeñas.
- Un plan, aunque sea simple: cuánto vas a aportar, con qué frecuencia y con qué horizonte de tiempo. Aportar una suma fija de forma periódica, sin importar si el mercado sube o baja ese mes (estrategia conocida como *dollar-cost averaging*), es la forma más habitual de arrancar sin necesitar acertar el "mejor momento" para comprar.

Con la cuenta abierta, el siguiente paso es entender qué podés comprar con ella — de eso trata la guía de [tipos de instrumentos](/glosario/tipos-de-instrumentos).

---

## 3. `/glosario/tipos-de-instrumentos` — "Tipos de instrumentos"

**Kicker:** Instrumentos
**Título:** Qué podés comprar en el mercado argentino
**Descripción corta:** Acciones, CEDEARs, letras, cauciones, ETFs — cada uno cumple un rol distinto según el riesgo y el plazo que busques.

### Texto

No todos los instrumentos sirven para lo mismo. Antes de elegir uno conviene tener claro, al menos, en qué moneda está expresado, qué tan rápido podés convertirlo de nuevo en efectivo (liquidez) y qué tan expuesto está a que su precio se mueva fuerte (riesgo).

**Acciones argentinas.** Participación directa en el capital de una empresa que cotiza en la Bolsa de Buenos Aires (BYMA), como YPF, Banco Galicia o Pampa Energía. Su precio depende tanto del desempeño de la empresa como del clima general del mercado local — en Argentina, eso incluye la variable política y macroeconómica de forma mucho más directa que en mercados más estables.

**CEDEARs (Certificados de Depósito Argentinos).** Representan acciones de empresas extranjeras (Apple, Amazon, Coca-Cola, y cientos más) pero se compran y venden en pesos, en la Bolsa local, sin necesidad de sacar dólares del país ni abrir una cuenta en el exterior. Son, para la mayoría de los inversores argentinos, la forma más simple de tener exposición a empresas internacionales y, de paso, a una cobertura implícita contra la devaluación del peso — porque el precio en pesos del CEDEAR sigue al precio en dólares de la acción de origen. En la próxima guía vas a ver por qué esa conversión usa puntualmente el dólar CCL.

**Letras (LECAPs y similares).** Instrumentos de deuda de corto plazo emitidos por el Tesoro argentino en pesos. A cambio de prestarle plata al Estado por un plazo determinado (semanas o pocos meses), recibís una tasa fija pactada de antemano. Suelen ser la base de estrategias de carry trade — podés simular una en nuestra [calculadora de carry trade](/calculadoras).

**Caución bursátil.** Un préstamo de muy corto plazo (desde 1 día hasta unos pocos meses) que se hace entre inversores dentro del propio mercado, garantizado por el mercado mismo. Quien tiene activos en su cuenta comitente los pone como garantía para tomar pesos prestados; quien tiene pesos disponibles los presta a cambio de una tasa. Es uno de los instrumentos más conservadores del mercado local, pensado para plazos muy cortos.

**ETFs (Exchange Traded Funds).** Fondos que cotizan en bolsa y replican el comportamiento de un índice, sector o canasta de activos completa (por ejemplo, el S&P 500) en una sola operación. En Argentina se accede a la mayoría de los ETFs más conocidos a través de su propio CEDEAR, de la misma forma que con una acción individual.

[VISUAL: cuadro comparativo de los 5 instrumentos con dos ejes simples — plazo típico (corto/mediano/largo) y nivel de riesgo (bajo/medio/alto) — a modo de referencia visual rápida, no como recomendación de inversión.]

Cualquiera de estos términos que quieras repasar más adelante también está en el [Glosario](/glosario) con ejemplos numéricos.

---

## 4. `/glosario/tipos-de-dolares` — "Tipos de dólares en Argentina"

**Kicker:** Dólar en Argentina
**Título:** Oficial, MEP, CCL, blue: las cuatro cotizaciones que conviene distinguir
**Descripción corta:** En Argentina no hay "un" dólar. Entender la diferencia entre cada cotización es clave para leer cualquier informe financiero del país.

### Texto

En la mayoría de los países del mundo hay un único tipo de cambio. En Argentina conviven varias cotizaciones del dólar al mismo tiempo, cada una con un origen y un uso distinto:

**Dólar oficial.** Es el tipo de cambio que fija el sistema financiero regulado (bancos, casas de cambio autorizadas) para las operaciones de comercio exterior y para la mayoría de las transacciones cotidianas en moneda extranjera. Suele estar sujeto a regulaciones del Banco Central.

**Dólar MEP (o "dólar bolsa").** Se obtiene comprando un bono o un CEDEAR en pesos y vendiendo ese mismo activo en dólares, ambas puntas dentro del mercado local. Es un mecanismo 100 % legal para hacerse de dólares sin pasar por el mercado oficial, y su cotización surge directamente de esa operación en el mercado de capitales.

**Dólar CCL (Contado con Liquidación).** Es prácticamente el mismo mecanismo que el MEP —comprar un activo en pesos y venderlo en dólares— con una diferencia clave: la punta en dólares se liquida en el exterior, no en Argentina. Por eso el CCL es la cotización que conecta el peso con el dólar "de afuera", y es la referencia que se usa para traer dólares al país o sacarlos, dentro del marco legal vigente en cada momento.

**Dólar blue.** Es la cotización del mercado informal (no regulado), que se mueve libremente según oferta y demanda fuera del circuito bancario y bursátil. No es ilegal comprarlo ni venderlo lo convierte en parte del sistema financiero formal — es, por definición, un mercado paralelo.

### Por qué el CEDEAR se relaciona con el dólar CCL

Un CEDEAR representa una acción que, en su mercado de origen, cotiza en dólares "de afuera" — literalmente fuera de Argentina. Para que el precio en pesos del CEDEAR tenga sentido, el mercado lo arbitra constantemente contra esa acción original convertida al tipo de cambio que conecta pesos con dólares del exterior: el CCL. Es la misma lógica que ya viste en el glosario bajo ["Brecha CCL/MEP"](/glosario): cuanto más se separan estas cotizaciones del dólar oficial, más se nota el "costo" de dolarizarse por esta vía.

[VISUAL: comparación simple de las 4 cotizaciones con valores ilustrativos fijos (no en vivo todavía — ver nota abajo), en el mismo estilo de tarjeta que usa `/radar`. Ejemplo de valores de referencia a usar en el borrador: Oficial $X, MEP $Y, CCL $Z, Blue $W — reemplazar por números de mentira claramente marcados como "ejemplo" hasta que decidas conectarlo a datos reales.]

Los valores de estas cuatro cotizaciones cambian todos los días — para la cifra actualizada de MEP, CCL y la brecha contra el oficial, el dato en vivo ya está en el [Radar de mercado](/radar).

---

## Notas para tu revisión

- En la guía de instrumentos mencioné de pasada que los CEDEARs tienen "tratamiento impositivo favorable" en algunas fuentes que consulté (exención de Ganancias al vender con resultado positivo) — decidí **no incluirlo** en este borrador porque no pude confirmar que siga vigente sin fecha exacta, y una afirmación impositiva incorrecta en un sitio de inversiones es un riesgo mayor que omitirla. Si querés que lo agreguemos, lo confirmamos con una fuente oficial (AFIP/ARCA) antes de publicarlo.
- No incluí nombres de brokers, tal como definiste.
- Mantuve el texto siempre en modo descriptivo, no de "recomendación": no sugiere comprar o vender nada puntual — consistente con el disclaimer que ya tiene el sitio.
- Los 4 títulos y descripciones cortas están pensados para ser el `<title>`/`meta description` de cada página cuando pasemos al código.
