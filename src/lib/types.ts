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

/** Reporte de análisis fundamental cargado por el admin. */
export interface Report {
  slug: string;
  ticker: string;
  company: string;
  title: string;
  summary: string;
  sector: string;
  publishedAt: string;
  verdict: Sentiment;
  /** Fragmento HTML estático generado por el admin (tablas, conclusiones). */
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
