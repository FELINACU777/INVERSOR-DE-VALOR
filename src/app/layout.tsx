import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getMarketSnapshot } from "@/lib/api";
import { CartProvider } from "@/lib/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Analytics } from "@vercel/analytics/next";

/*
 * Tipografía (rediseño editorial estilo Financial Times):
 *  - Source Serif 4 → títulos (H1/H2), nombre de marca y subtítulos de tarjeta.
 *  - Inter (sans) → texto de cuerpo y UI general.
 *  - IBM Plex Mono → cifras, tickers, labels uppercase y metadatos.
 */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "inversiondevalor — Análisis institucionales, simplificados",
    template: "%s · inversiondevalor",
  },
  description:
    "Plataforma de análisis fundamental, radar de mercado y educación financiera para inversores novatos e intermedios. Ningún contenido constituye recomendación de inversión.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Se pide una sola vez acá (Server Component) y se pasa como prop: el
  // ticker tape del navbar es solo presentacional, no vuelve a pedir datos.
  // Usa el mismo caché ISR de 5 minutos que ya consume /radar.
  //
  // A propósito NO se resuelve la sesión de usuario acá: layout.tsx es
  // compartido por todo el sitio, así que si este Server Component leyera
  // cookies() (vía getCurrentUser()), Next.js pierde el ISR de TODAS las
  // páginas, no solo de esta. El estado de sesión del navbar se resuelve
  // del lado del cliente (ver Navbar) — es exactamente la misma cookie,
  // pero leída sin forzar renderizado dinámico del layout.
  const snapshot = await getMarketSnapshot();

  return (
    <html lang="es">
      <body
        className={`${inter.variable} ${plexMono.variable} ${sourceSerif.variable} antialiased`}
      >
        <CartProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar indicators={snapshot.indicators} />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
        </CartProvider>
        {/* Recolecta page views para /admin/metricas. Solo cuenta tráfico
            real en el sitio desplegado (producción/preview) — en
            localhost no genera datos, es esperado. */}
        <Analytics />
      </body>
    </html>
  );
}
