import type { Report } from "@/lib/types";

/**
 * Reportes de análisis fundamental.
 *
 * El campo `html` contiene el fragmento HTML estático generado por el admin
 * (tablas de múltiplos, conclusiones). El wrapper `.report-html` de
 * globals.css se encarga de que cualquier fragmento herede el estilo global.
 *
 * A futuro: mover a una tabla `reports` en Supabase con el mismo shape.
 */
export const REPORTS: Report[] = [
  {
    slug: "vist-vista-energy-q2-2026",
    ticker: "VIST",
    company: "Vista Energy",
    title: "Vista Energy: crecimiento de producción con múltiplos de empresa madura",
    summary:
      "El productor no convencional de Vaca Muerta sigue aumentando producción a doble dígito mientras cotiza a múltiplos por debajo de sus comparables de Permian.",
    sector: "Energía",
    publishedAt: "2026-07-02",
    verdict: "positive",
    html: `
      <h2>Múltiplos de valuación</h2>
      <table>
        <thead>
          <tr><th>Métrica</th><th>VIST</th><th>Sector</th><th>Lectura</th></tr>
        </thead>
        <tbody>
          <tr><td>PER</td><td>7,8x</td><td>11,2x</td><td class="pos">Descuento 30 %</td></tr>
          <tr><td>EV/EBITDA</td><td>3,9x</td><td>5,6x</td><td class="pos">Barata vs. pares</td></tr>
          <tr><td>ROE</td><td>24,1 %</td><td>15,3 %</td><td class="pos">Calidad superior</td></tr>
          <tr><td>Deuda Neta/EBITDA</td><td>0,7x</td><td>1,1x</td><td class="pos">Balance sólido</td></tr>
          <tr><td>FCF Yield</td><td>6,2 %</td><td>7,0 %</td><td class="warn">Capex intensivo</td></tr>
        </tbody>
      </table>
      <h2>Conclusiones del análisis</h2>
      <p><strong>Tesis:</strong> Vista combina crecimiento de producción (+20 % interanual)
      con disciplina de capital. El mercado le asigna múltiplos de empresa madura pese a
      que su curva de pozos en Vaca Muerta sugiere años de expansión por delante.</p>
      <ul>
        <li>El costo de extracción (lifting cost) sigue bajando por economías de escala.</li>
        <li>Riesgo principal: precio del Brent debajo de US$ 65 comprime el FCF.</li>
        <li>Riesgo local: acceso a divisas y cambios regulatorios en Argentina.</li>
      </ul>
      <blockquote>El descuento de valuación se explica más por el código postal que por
      los fundamentos del negocio.</blockquote>
    `,
  },
  {
    slug: "ko-coca-cola-defensiva-2026",
    ticker: "KO",
    company: "The Coca-Cola Company",
    title: "Coca-Cola: el dividendo aristócrata paga por esperar, pero el precio no regala nada",
    summary:
      "Negocio defensivo de calidad excepcional con 60+ años de dividendos crecientes, cotizando a múltiplos exigentes que limitan el retorno esperado.",
    sector: "Consumo defensivo",
    publishedAt: "2026-06-18",
    verdict: "neutral",
    html: `
      <h2>Múltiplos de valuación</h2>
      <table>
        <thead>
          <tr><th>Métrica</th><th>KO</th><th>Promedio 10 años</th><th>Lectura</th></tr>
        </thead>
        <tbody>
          <tr><td>PER</td><td>24,5x</td><td>23,1x</td><td class="warn">Levemente caro</td></tr>
          <tr><td>EV/EBITDA</td><td>19,2x</td><td>18,0x</td><td class="warn">Sin descuento</td></tr>
          <tr><td>ROE</td><td>39,8 %</td><td>37,5 %</td><td class="pos">Franquicia intacta</td></tr>
          <tr><td>Dividend Yield</td><td>3,1 %</td><td>3,0 %</td><td class="pos">Confiable</td></tr>
          <tr><td>Crecimiento ventas</td><td>4,2 %</td><td>3,8 %</td><td class="warn">Maduro</td></tr>
        </tbody>
      </table>
      <h2>Conclusiones del análisis</h2>
      <p><strong>Tesis:</strong> KO es el arquetipo del negocio de calidad: marca dominante,
      pricing power y retornos sobre el capital extraordinarios. El problema no es la
      empresa sino el precio: a 24x ganancias, el retorno esperado a 10 años queda
      limitado al crecimiento del dividendo.</p>
      <ul>
        <li>Apta como posición defensiva o "bond proxy" en carteras conservadoras.</li>
        <li>Sensible a subas de tasas: compite contra la renta fija por el mismo inversor.</li>
        <li class="neg">No esperar apreciación significativa del capital a estos múltiplos.</li>
      </ul>
    `,
  },
  {
    slug: "meli-mercadolibre-crecimiento-2026",
    ticker: "MELI",
    company: "MercadoLibre",
    title: "MercadoLibre: la fintech escondida dentro del e-commerce justifica la prima",
    summary:
      "Mercado Pago ya genera más de la mitad de los ingresos. La valuación es exigente en múltiplos tradicionales pero razonable ajustada por crecimiento.",
    sector: "Tecnología / Fintech",
    publishedAt: "2026-05-30",
    verdict: "positive",
    html: `
      <h2>Múltiplos de valuación</h2>
      <table>
        <thead>
          <tr><th>Métrica</th><th>MELI</th><th>Sector</th><th>Lectura</th></tr>
        </thead>
        <tbody>
          <tr><td>PER</td><td>42,0x</td><td>28,5x</td><td class="neg">Prima elevada</td></tr>
          <tr><td>PEG (PER/crecimiento)</td><td>1,1x</td><td>1,8x</td><td class="pos">Barata vs. growth</td></tr>
          <tr><td>EV/EBITDA</td><td>22,4x</td><td>16,9x</td><td class="warn">Exigente</td></tr>
          <tr><td>ROE</td><td>31,5 %</td><td>18,2 %</td><td class="pos">Excelente</td></tr>
          <tr><td>Crecimiento ingresos</td><td>+38 %</td><td>+16 %</td><td class="pos">Líder regional</td></tr>
        </tbody>
      </table>
      <h2>Conclusiones del análisis</h2>
      <p><strong>Tesis:</strong> el mercado sigue valuando a MELI como e-commerce cuando
      más de la mitad del negocio ya es una fintech de alto margen (créditos, adquirencia,
      billetera). El PEG cercano a 1 indica que la prima de PER está respaldada por
      crecimiento real de utilidades.</p>
      <ul>
        <li>Ecosistema con efectos de red: cada vertical alimenta a las demás.</li>
        <li>Riesgo: morosidad de la cartera de créditos en un escenario recesivo regional.</li>
        <li>Riesgo cambiario: ingresos en monedas latinoamericanas volátiles.</li>
      </ul>
    `,
  },
];

export function getReportBySlug(slug: string): Report | undefined {
  return REPORTS.find((r) => r.slug === slug);
}
