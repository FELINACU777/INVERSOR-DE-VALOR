/**
 * Wrapper para embeber fragmentos HTML estáticos generados por el admin
 * (tablas de PER, EV/EBITDA, ROE, conclusiones del activo).
 *
 * El estilado vive en la clase global `.report-html` (globals.css), de modo
 * que cualquier fragmento pegado por el admin hereda automáticamente la
 * tipografía monospace en tablas, los colores semánticos (.pos/.warn/.neg)
 * y el look editorial de la plataforma.
 *
 * Nota: el HTML proviene exclusivamente del admin (contenido propio y
 * confiable). Si en el futuro se aceptara HTML de terceros, sanitizar antes.
 */
export function ReportHtml({ html }: { html: string }) {
  return (
    <div className="report-html" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
