"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TickerTape } from "@/components/layout/ticker-tape";
import { CartButton } from "@/components/cart/cart-button";
import { LogoutButton } from "@/components/auth/logout-button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { MarketIndicator } from "@/lib/types";

const NAV_LINKS = [
  { href: "/analisis", label: "Análisis" },
  { href: "/radar", label: "Radar de Mercado" },
  { href: "/calculadoras", label: "Calculadoras" },
  { href: "/glosario", label: "Glosario" },
];

// Registro, Login y Admin usan un header simplificado (sin ticker ni CTA de
// alta), según el brief de rediseño: son pantallas "de salida" del flujo,
// no de navegación exploratoria.
const SIMPLE_HEADER_PREFIXES = ["/registro", "/login", "/admin"];

export function Navbar({ indicators }: { indicators: MarketIndicator[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const simple = SIMPLE_HEADER_PREFIXES.some((p) => pathname.startsWith(p));
  // El ticker tape solo tiene sentido en /radar (es la sección que ya
  // muestra estos mismos indicadores en detalle): en el resto del sitio
  // era ruido, no navegación ni contexto útil.
  const showTicker = pathname === "/radar" || pathname.startsWith("/radar/");

  // La sesión se resuelve acá, del lado del cliente, y no en el layout del
  // servidor: así el resto del sitio (/, /analisis, /radar…) puede seguir
  // siendo estático/ISR sin depender de cookies() en cada request. Es la
  // misma cookie de todas formas — @supabase/ssr la sincroniza entre
  // cliente y servidor, acá solo la leemos sin forzar renderizado dinámico.
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="font-serif text-[19px] font-semibold tracking-tight">
            inversion<span className="text-brand">de</span>valor
          </span>
        </Link>

        {!simple && (
          <nav className="hidden items-center gap-7 md:flex" aria-label="Principal">
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "border-b-2 border-transparent pb-[22px] pt-[22px] text-sm font-medium text-muted transition-colors hover:text-foreground",
                    active && "border-brand text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <CartButton />
            {userEmail ? (
              <div className="flex items-center gap-3">
                <span
                  className="max-w-[140px] truncate text-sm text-muted"
                  title={userEmail}
                >
                  {userEmail}
                </span>
                <LogoutButton className="rounded-[3px] border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground" />
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-muted transition-colors hover:text-foreground"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  className="rounded-[3px] bg-ink px-[18px] py-2.5 text-[13.5px] font-semibold text-background transition-colors hover:bg-brand"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>
        )}

        {!simple && (
          <div className="flex items-center gap-1 md:hidden">
            <CartButton />
            <button
              type="button"
              className="rounded p-2 text-muted hover:text-foreground"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {!simple && open && (
        <nav className="border-t border-border bg-background px-4 py-3 md:hidden" aria-label="Móvil">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded px-3 py-2 text-sm text-muted hover:bg-surface-raised hover:text-foreground",
                    pathname.startsWith(link.href) && "bg-surface-raised text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {userEmail ? (
              <li className="flex items-center justify-between gap-3 px-3 pt-2">
                <span className="truncate text-sm text-muted" title={userEmail}>
                  {userEmail}
                </span>
                <LogoutButton className="shrink-0 rounded-[3px] border border-border px-3 py-1.5 text-sm text-muted" />
              </li>
            ) : (
              <>
                <li>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="block rounded px-3 py-2 text-sm text-muted hover:bg-surface-raised hover:text-foreground"
                  >
                    Iniciar sesión
                  </Link>
                </li>
                <li className="pt-2">
                  <Link
                    href="/registro"
                    onClick={() => setOpen(false)}
                    className="block rounded-[3px] bg-ink px-3 py-2 text-center text-sm font-semibold text-background"
                  >
                    Crear cuenta
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      )}

      {showTicker && <TickerTape indicators={indicators} />}
    </header>
  );
}
