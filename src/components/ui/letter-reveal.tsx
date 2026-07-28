/**
 * Contenido de un título que aparece letra por letra al cargar la página.
 * Server Component a propósito — no hace falta "use client": es una
 * animación de entrada que se dispara una sola vez, no depende de
 * interacción ni de scroll, así que se resuelve con CSS puro (@keyframes
 * fadeUp + animation-delay calculado por índice de carácter, ver la clase
 * ".letter-reveal" en globals.css). Se usa DENTRO de un <h1>/<h2> normal —
 * no define su propia etiqueta de heading, así el padre sigue controlando
 * la tipografía (font-serif, tamaño, etc.) por herencia de CSS.
 *
 * Los espacios entre palabras NO se envuelven en un span animado: van como
 * texto plano entre los bloques de cada palabra. Envolver un espacio en un
 * span con display:inline-block (necesario para que el translateY se note
 * por letra) hace que el navegador lo trate como una caja más, no como un
 * punto de corte de línea normal — el texto terminaba viéndose todo junto,
 * sin saltos de palabra. Cada palabra sí va en su propio inline-block (para
 * que no se corte a la mitad al saltar de línea), y adentro, cada letra en
 * el suyo con su propio delay.
 *
 * `segments` permite mezclar tramos con distinto estilo dentro del mismo
 * título (ej: el tramo en teal itálico del hero) sin cortar la secuencia
 * de delays — el índice de carácter sigue avanzando de un segmento al
 * siguiente como si fuera una sola cadena.
 *
 * Accesibilidad: la versión letra por letra queda aria-hidden (evita que un
 * lector de pantalla la lea carácter por carácter), y al lado va el texto
 * real completo en un <span className="sr-only"> para que lectores de
 * pantalla, buscadores y copiar/pegar sigan funcionando normal.
 */
interface Segment {
  text: string;
  className?: string;
}

export function LetterReveal({
  segments,
  startDelayMs = 180,
  stepMs = 28,
}: {
  segments: Segment[];
  startDelayMs?: number;
  stepMs?: number;
}) {
  let index = 0;
  const fullText = segments.map((s) => s.text).join("");

  return (
    <>
      <span aria-hidden="true">
        {segments.map((segment, segIndex) => (
          <span key={segIndex} className={segment.className}>
            {segment.text.split(" ").map((word, wordIndex) => (
              <span key={wordIndex}>
                {wordIndex > 0 ? " " : null}
                <span className="inline-block">
                  {Array.from(word).map((char) => {
                    const delay = startDelayMs + index * stepMs;
                    index += 1;
                    return (
                      <span
                        key={index}
                        className="letter-reveal"
                        style={{ animationDelay: `${delay}ms` }}
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
      <span className="sr-only">{fullText}</span>
    </>
  );
}
