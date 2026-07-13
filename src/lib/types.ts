/** Sentimiento semántico: mapea 1:1 a los colores verde / ámbar / rojo del tema. */
export type Sentiment = "positive" | "neutral" | "negative";

/** Un indicador del Radar de Mercado, ya normalizado para la UI. */
export interface MarketIndicator {
  id: string;
  /** Nombre visible: "VIX", "S&P 500", "Riesgo País"… */
  label: string;
  /** Aclaración corta bajo el nombre. */
  sublabel?: string;
  /** Valor principal ya listo para mostrar en monospace. */
  value: number;
  unit?: string;
  /** Variación diaria absoluta y porcentual, si aplica. */
  change?: number;
  changePct?: number;
  source: string;
  updatedAt: string;
  /** true si el dato proviene del fallback estático (API caída). */
  stale: boolean;
}

/** Foto completa del mercado que consume el motor evaluador. */
export interface MarketSnapshot {
  indicators: MarketIndicator[];
  /** Dólares argentinos crudos para cálculos de brecha. */
  dolares: {
    oficial: number | null;
    mep: number | null;
    ccl: number | null;
    blue: number | null;
  };
  generatedAt: string;
}

/** Conclusión generada por el motor de lógica. */
export interface MarketConclusion {
  indicatorId: string;
  title: string;
  sentiment: Sentiment;
  text: string;
}

/** Ítem del feed de noticias ya parseado. */
export interface NewsItem {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  excerpt: string;
}

/**
 * Reporte cargado por el admin desde /admin. Puede cubrir un solo activo o
 * una cartera completa, por eso no lleva ticker/company fijos: esa
 * información, si existe, ya está dentro del propio HTML subido.
 */
export interface Report {
  id: string;
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  sentiment: Sentiment | null;
  /** HTML subido por el admin (fragmento o documento completo). Se renderiza en un iframe aislado. */
  html: string;
}

/** Término del glosario financiero. */
export interface GlossaryTerm {
  term: string;
  category: string;
  short: string;
  explanation: string;
  example?: string;
}
