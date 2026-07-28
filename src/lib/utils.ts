import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const nfEs = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const nfEs0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** Formatea un número al estilo es-AR (1.234,56). */
export function fmt(value: number, decimals = 2): string {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Formatea moneda genérica en USD/ARS sin decimales para montos grandes. */
export function fmtMoney(value: number): string {
  return `$ ${value >= 10000 ? nfEs0.format(value) : nfEs.format(value)}`;
}

/**
 * Solo el número de un precio, sin símbolo de moneda (ej: "9.500" o "12.000").
 * Mismo umbral de decimales que fmtPrice — extraído acá para que ambas
 * funciones (y cualquier UI que muestre monto y moneda por separado, como
 * FeaturedReportCard) usen exactamente la misma regla de formato.
 */
export function fmtAmount(value: number): string {
  return value >= 10000 ? nfEs0.format(value) : nfEs.format(value);
}

/**
 * Precio de un análisis pago, con el símbolo correcto según moneda.
 * No usar fmtMoney() acá al lado de la moneda: fmtMoney ya trae su propio
 * "$", y anteponerle "ARS"/"US$" duplicaba el símbolo (ej. "US$ $ 15.000").
 */
export function fmtPrice(value: number, currency: "ARS" | "USD"): string {
  const amount = fmtAmount(value);
  return currency === "USD" ? `US$ ${amount}` : `$ ${amount}`;
}

/** Formatea variación porcentual con signo: +1,24 % / −0,80 %. */
export function fmtPct(value: number, decimals = 2): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${fmt(value, decimals)} %`;
}

/** Fecha corta en español: 13 jul 2026 */
export function fmtDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Hora relativa: "hace 3 h", "hace 20 min" */
export function timeAgo(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const diffMs = Date.now() - d.getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.round(h / 24);
  return `hace ${days} d`;
}
