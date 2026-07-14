/*
 * Servicios de datos de mercado (solo servidor).
 *
 * Fuentes:
 *  - Yahoo Finance (endpoint público v8/chart): VIX, Brent, S&P 500, MERVAL,
 *    NASDAQ, tasas 10Y, bonos 20Y (proxy ETF TLT) y BTC.
 *  - DolarApi (ecosistema Dolarito/DolarApp): oficial, MEP, CCL, blue.
 *  - ArgentinaDatos: riesgo país (EMBI Argentina).
 *  - FRED (opcional, requiere FRED_API_KEY): balance de la Fed (WALCL) como
 *    proxy de inyecciones/retiros de liquidez (QE/QT). Sin la key se usa un
 *    valor de referencia estático marcado como "stale".
 *
 * Toda función devuelve SIEMPRE un MarketIndicator: si la API externa falla,
 * cae al valor de fallback con stale=true para que la UI nunca rompa.
 */

import type { MarketIndicator, MarketSnapshot } from "@/lib/types";

const YAHOO_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";
const DOLAR_API = "https://dolarapi.com/v1/dolares";
const RIESGO_PAIS_API =
  "https://api.argentinadatos.com/v1/finanzas/indices/riesgo-pais/ultimo";
const FRED_API = "https://api.stlouisfed.org/fred/series/observations";

/** Revalidación ISR de datos de mercado: 5 minutos. */
const REVALIDATE_SECONDS = 300;

const FETCH_HEADERS = {
  // Yahoo devuelve 429/403 a user-agents vacíos.
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "application/json",
};

interface YahooDef {
  id: string;
  symbol: string;
  label: string;
  sublabel?: string;
  unit?: string;
  fallback: number;
}

const YAHOO_INDICATORS: YahooDef[] = [
  { id: "vix", symbol: "^VIX", label: "VIX", sublabel: "Índice de volatilidad", unit: "pts", fallback: 16.5 },
  { id: "brent", symbol: "BZ=F", label: "BRENT", sublabel: "Petróleo, futuro", unit: "USD/bbl", fallback: 78.0 },
  { id: "spx", symbol: "^GSPC", label: "S&P 500", sublabel: "EE. UU. large cap", unit: "pts", fallback: 5600 },
  { id: "merval", symbol: "^MERV", label: "MERVAL", sublabel: "Panel líder, Bolsa de Bs. As.", unit: "pts", fallback: 1620000 },
  { id: "nasdaq", symbol: "^IXIC", label: "NASDAQ", sublabel: "Composite", unit: "pts", fallback: 18200 },
  { id: "us10y", symbol: "^TNX", label: "Bonos 10Y", sublabel: "Rendimiento Tesoro EE. UU.", unit: "%", fallback: 4.3 },
  { id: "us20y", symbol: "TLT", label: "Bonos 20Y", sublabel: "Proxy ETF TLT (20+ años)", unit: "USD", fallback: 92.0 },
  { id: "btc", symbol: "BTC-USD", label: "BTC", sublabel: "Bitcoin / USD", unit: "USD", fallback: 65000 },
];

function nowIso(): string {
  return new Date().toISOString();
}

function fallbackIndicator(def: {
  id: string;
  label: string;
  sublabel?: string;
  unit?: string;
  fallback: number;
  source: string;
}): MarketIndicator {
  return {
    id: def.id,
    label: def.label,
    sublabel: def.sublabel,
    value: def.fallback,
    unit: def.unit,
    source: def.source,
    updatedAt: nowIso(),
    stale: true,
  };
}

/** Cotización individual desde Yahoo Finance (endpoint chart, sin API key). */
export async function fetchYahooQuote(def: YahooDef): Promise<MarketIndicator> {
  try {
    const res = await fetch(
      `${YAHOO_BASE}/${encodeURIComponent(def.symbol)}?interval=1d&range=5d`,
      { headers: FETCH_HEADERS, next: { revalidate: REVALIDATE_SECONDS } }
    );
    if (!res.ok) throw new Error(`Yahoo ${def.symbol}: HTTP ${res.status}`);
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price: number | undefined = meta?.regularMarketPrice;
    const prev: number | undefined =
      meta?.chartPreviousClose ?? meta?.previousClose;
    if (typeof price !== "number") throw new Error(`Yahoo ${def.symbol}: sin precio`);

    const change = typeof prev === "number" ? price - prev : undefined;
    return {
      id: def.id,
      label: def.label,
      sublabel: def.sublabel,
      value: price,
      unit: def.unit,
      change,
      changePct:
        change !== undefined && prev ? (change / prev) * 100 : undefined,
      source: "Yahoo Finance",
      updatedAt: nowIso(),
      stale: false,
    };
  } catch {
    return fallbackIndicator({ ...def, source: "Yahoo Finance (fallback)" });
  }
}

interface DolarApiItem {
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
}

/** Dólares argentinos (oficial, MEP, CCL, blue) desde DolarApi. */
export async function fetchDolares(): Promise<MarketSnapshot["dolares"]> {
  try {
    const res = await fetch(DOLAR_API, {
      headers: FETCH_HEADERS,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) throw new Error(`DolarApi: HTTP ${res.status}`);
    const items: DolarApiItem[] = await res.json();
    const byCasa = (casa: string) =>
      items.find((d) => d.casa === casa)?.venta ?? null;
    return {
      oficial: byCasa("oficial"),
      mep: byCasa("bolsa"),
      ccl: byCasa("contadoconliqui"),
      blue: byCasa("blue"),
    };
  } catch {
    return { oficial: null, mep: null, ccl: null, blue: null };
  }
}

/** Riesgo país argentino (EMBI) desde ArgentinaDatos. */
export async function fetchRiesgoPais(): Promise<MarketIndicator> {
  const def = {
    id: "riesgo-pais",
    label: "Riesgo País",
    sublabel: "EMBI Argentina",
    unit: "pb",
    fallback: 750,
  };
  try {
    const res = await fetch(RIESGO_PAIS_API, {
      headers: FETCH_HEADERS,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) throw new Error(`ArgentinaDatos: HTTP ${res.status}`);
    const json: { fecha: string; valor: number } = await res.json();
    return {
      ...def,
      value: json.valor,
      source: "ArgentinaDatos",
      updatedAt: json.fecha ?? nowIso(),
      stale: false,
    };
  } catch {
    return fallbackIndicator({ ...def, source: "ArgentinaDatos (fallback)" });
  }
}

/**
 * Balance de la Reserva Federal (serie WALCL, millones de USD) como proxy de
 * QE/QT. Devuelve el nivel en billones (trillions) y la variación semanal.
 */
export async function fetchFedBalance(): Promise<MarketIndicator> {
  const def = {
    id: "qe",
    label: "Balance Fed (QE/QT)",
    sublabel: "Activos totales, serie WALCL",
    unit: "US$ bn",
    fallback: 6700,
  };
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return fallbackIndicator({
      ...def,
      source: "FRED (configurar FRED_API_KEY)",
    });
  }
  try {
    const url = `${FRED_API}?series_id=WALCL&api_key=${apiKey}&file_type=json&sort_order=desc&limit=2`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`FRED: HTTP ${res.status}`);
    const json = await res.json();
    const obs: { date: string; value: string }[] = json?.observations ?? [];
    const latest = parseFloat(obs[0]?.value);
    const prev = parseFloat(obs[1]?.value);
    if (!Number.isFinite(latest)) throw new Error("FRED: sin observaciones");

    const latestBn = latest / 1000; // millones → miles de millones
    const change = Number.isFinite(prev) ? (latest - prev) / 1000 : undefined;
    return {
      ...def,
      value: latestBn,
      change,
      changePct:
        change !== undefined && prev ? (change / (prev / 1000)) * 100 : undefined,
      source: "FRED",
      updatedAt: obs[0]?.date ?? nowIso(),
      stale: false,
    };
  } catch {
    return fallbackIndicator({ ...def, source: "FRED (fallback)" });
  }
}

/** Construye los indicadores de brecha cambiaria a partir de los dólares. */
function buildBrechaIndicators(
  dolares: MarketSnapshot["dolares"]
): MarketIndicator[] {
  const { oficial, mep, ccl } = dolares;
  const indicators: MarketIndicator[] = [];

  if (ccl !== null) {
    indicators.push({
      id: "ccl",
      label: "Dólar CCL",
      sublabel:
        oficial !== null
          ? `Brecha vs. oficial: ${(((ccl - oficial) / oficial) * 100).toFixed(1)} %`
          : "Contado con liquidación",
      value: ccl,
      unit: "ARS",
      source: "DolarApi",
      updatedAt: nowIso(),
      stale: false,
    });
  }
  if (mep !== null) {
    indicators.push({
      id: "mep",
      label: "Dólar MEP",
      sublabel:
        oficial !== null
          ? `Brecha vs. oficial: ${(((mep - oficial) / oficial) * 100).toFixed(1)} %`
          : "Dólar bolsa",
      value: mep,
      unit: "ARS",
      source: "DolarApi",
      updatedAt: nowIso(),
      stale: false,
    });
  }
  if (indicators.length === 0) {
    // DolarApi caído: mostramos referencia estática para no romper la grilla.
    indicators.push(
      fallbackIndicator({
        id: "ccl",
        label: "Dólar CCL",
        sublabel: "Contado con liquidación",
        unit: "ARS",
        fallback: 1300,
        source: "DolarApi (fallback)",
      }),
      fallbackIndicator({
        id: "mep",
        label: "Dólar MEP",
        sublabel: "Dólar bolsa",
        unit: "ARS",
        fallback: 1280,
        source: "DolarApi (fallback)",
      })
    );
  }
  return indicators;
}

/**
 * Punto de entrada del Radar de Mercado: agrega todas las fuentes en paralelo
 * y devuelve la foto completa lista para la UI y el motor evaluador.
 */
export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  const [yahooResults, dolares, riesgoPais, fed] = await Promise.all([
    Promise.all(YAHOO_INDICATORS.map(fetchYahooQuote)),
    fetchDolares(),
    fetchRiesgoPais(),
    fetchFedBalance(),
  ]);

  return {
    indicators: [
      ...yahooResults,
      riesgoPais,
      ...buildBrechaIndicators(dolares),
      fed,
    ],
    dolares,
    generatedAt: nowIso(),
  };
}

/** Serie de cierres diarios del último mes, para el mini-gráfico del hero. */
const SPX_SPARKLINE_FALLBACK = [
  5290, 5310, 5265, 5330, 5350, 5340, 5375, 5360, 5390, 5410, 5395, 5420,
  5440, 5430, 5460, 5480, 5470, 5500, 5490, 5520, 5540, 5560,
];

/** Cierres diarios del S&P 500 (~1 mes) para el sparkline animado del hero. */
export async function fetchSpxSparkline(): Promise<number[]> {
  try {
    const res = await fetch(
      `${YAHOO_BASE}/%5EGSPC?interval=1d&range=1mo`,
      { headers: FETCH_HEADERS, next: { revalidate: REVALIDATE_SECONDS } }
    );
    if (!res.ok) throw new Error(`Yahoo ^GSPC sparkline: HTTP ${res.status}`);
    const json = await res.json();
    const closes: (number | null)[] =
      json?.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? [];
    const clean = closes.filter((v): v is number => typeof v === "number");
    return clean.length >= 5 ? clean : SPX_SPARKLINE_FALLBACK;
  } catch {
    return SPX_SPARKLINE_FALLBACK;
  }
}
