import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

/*
 * Tipografía:
 *  - Inter (sans elegante) → lectura general, titulares, UI.
 *  - IBM Plex Mono (monospace rigurosa) → tablas, cotizaciones y datos financieros.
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

export const metadata: Metadata = {
  title: {
    default: "inversiondevalor — Análisis institucionales, simplificados",
    template: "%s · inversiondevalor",
  },
  description:
    "Plataforma de análisis fundamental, radar de mercado y educación financiera para inversores novatos e intermedios. Ningún contenido constituye recomendación de inversión.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} ${plexMono.variable} antialiased`}>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
