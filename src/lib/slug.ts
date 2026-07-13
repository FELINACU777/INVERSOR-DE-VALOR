// Rango Unicode U+0300–U+036F (marcas diacríticas combinantes): tras
// normalize("NFD") separa "á" en "a" + acento; esto quita el acento suelto.
const COMBINING_MARKS = /[̀-ͯ]/g;

/** Convierte texto libre en un slug URL-safe: "Vista Energy Q2" -> "vista-energy-q2". */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

/** Extrae el contenido de <title> de un documento HTML, si existe. */
export function extractHtmlTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match ? match[1].trim() : null;
}
