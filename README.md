# inversiondevalor

Plataforma web de análisis de inversiones para inversores novatos e intermedios.
Análisis institucionales simplificados, radar de mercado con conclusiones
automáticas, educación financiera y herramientas interactivas.

> **Aviso legal:** ninguno de los análisis o datos presentados en esta web
> constituye una recomendación de inversión.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router, Server Components, ISR) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS v4 (tokens semánticos en `globals.css`) |
| Gráficos | Recharts |
| Iconos | lucide-react |
| RSS | rss-parser |
| Auth / DB | Supabase (`@supabase/ssr`) |
| Deploy | Vercel + GitHub |

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completar credenciales de Supabase
npm run dev                  # http://localhost:3000
```

## Estructura

```
src/
├── app/                    # Rutas (App Router)
│   ├── page.tsx            # Landing: hero, tarjetas, CTA, disclaimer
│   ├── analisis/           # Listado + detalle de reportes fundamentales
│   ├── radar/              # Radar de mercado + feed de noticias
│   ├── calculadora/        # Interés compuesto (client)
│   ├── glosario/           # Glosario con acordeón (client)
│   └── registro/           # Alta de usuario (Supabase Auth)
├── components/
│   ├── layout/             # Navbar, footer
│   ├── ui/                 # Disclaimer, badges, headers
│   ├── analisis/           # ReportHtml: wrapper de HTML del admin
│   ├── radar/              # IndicatorCard, MarketConclusions, NewsFeed
│   ├── calculadora/        # CompoundCalculator (client, Recharts)
│   ├── glosario/           # TermAccordion (client)
│   └── auth/               # SignupForm (client)
├── lib/
│   ├── api.ts              # Yahoo Finance, DolarApi, ArgentinaDatos, FRED
│   ├── evaluator.ts        # Motor de lógica → conclusiones automáticas
│   ├── rss.ts              # Agregador de feeds RSS financieros
│   ├── supabase/           # Clientes browser/server
│   ├── types.ts            # Tipos compartidos
│   └── utils.ts            # cn(), formateadores es-AR
└── data/                   # Glosario y reportes (futuro: tablas Supabase)
```

## Fuentes de datos

- **Yahoo Finance** (endpoint público `v8/finance/chart`): VIX, Brent, S&P 500,
  NASDAQ, tasa 10Y (`^TNX`), bonos 20Y (proxy ETF `TLT`), BTC.
- **DolarApi**: dólar oficial, MEP, CCL y blue → cálculo de brechas.
- **ArgentinaDatos**: riesgo país (EMBI).
- **FRED** (opcional, `FRED_API_KEY`): balance de la Fed (WALCL) como proxy QE/QT.

Todos los servicios tienen fallback estático (`stale: true`) para que la UI
nunca rompa si una fuente externa está caída. Revalidación ISR: 5 minutos.

## Deploy (Vercel + Supabase + GitHub)

1. Crear proyecto en [supabase.com](https://supabase.com) → copiar URL y anon key.
2. Push a GitHub e importar el repo en [vercel.com](https://vercel.com).
3. Configurar en Vercel las variables de `.env.example`.
