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
  startDelayMs = 150,
  stepMs = 16,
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
            {Array.from(segment.text).map((char) => {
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
        ))}
      </span>
      <span className="sr-only">{fullText}</span>
    </>
  );
}
