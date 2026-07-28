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

/** Moneda de los análisis pagos. */
export type Currency = "ARS" | "USD";

/**
 * Reporte cargado por el admin desde /admin como archivo PDF. Puede cubrir
 * un solo activo o una cartera completa, por eso no lleva ticker/company
 * fijos: esa información, si existe, va en el propio PDF.
 */
export interface Report {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  sector: string;
  publishedAt: string;
  sentiment: Sentiment | null;
  /** Si es false, price y currency deben estar cargados. */
  isFree: boolean;
  /** Flag manual del admin: como mucho un reporte a la vez debería tenerlo en true. */
  isBestseller: boolean;
  price: number | null;
  currency: Currency | null;
  /** Ruta dentro del bucket de Storage (reports-free o reports-paid), no la URL completa. */
  pdfPath: string;
  /**
   * URL para ver/descargar el PDF. Para los gratuitos es una URL pública
   * directa (bucket público). Para los pagos queda vacía hasta que exista
   * una compra confirmada — hoy no hay pasarela de pago, así que nunca se
   * resuelve todavía (ver components/analisis/report-card.tsx).
   */
  pdfUrl: string;
}

/** Estado de una orden de compra (pago por transferencia coordinado por WhatsApp). */
export type OrderStatus = "pendiente" | "pagada" | "rechazada";

/**
 * Una orden = una conversación de WhatsApp = una transferencia = un número.
 * Puede incluir más de un análisis (ver OrderItem). El status lo cambia
 * únicamente /admin; el comprador solo puede crear y ver las suyas.
 */
export interface Order {
  id: string;
  userId: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  approvedAt: string | null;
}

/** Un análisis dentro de una orden, con el precio congelado al momento de la compra. */
export interface OrderItem {
  id: string;
  orderId: string;
  reportId: string;
  price: number;
  currency: Currency;
  createdAt: string;
}

/**
 * Reseña de un usuario logueado sobre la plataforma (no sobre un informe en
 * particular). Solo se muestran las aprobadas por el admin — ver
 * lib/reviews.ts y la columna is_published en supabase/schema.sql.
 */
export interface Review {
  id: string;
  rating: number;
  comment: string;
  /** Nombre corto ("Martín G."), snapshot tomado al momento de enviar la reseña. */
  authorName: string;
  createdAt: string;
}

/** Término del glosario financiero. */
export interface GlossaryTerm {
  term: string;
  category: string;
  short: string;
  explanation: string;
  example?: string;
}
