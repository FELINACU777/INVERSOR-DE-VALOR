"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TickerTape } from "@/components/layout/ticker-tape";
import { CartButton } from "@/components/cart/cart-button";
import type { MarketIndicator } from "@/lib/types";

const NAV_LINKS = [
  { href: "/analisis", label: "Análisis" },
  { href: "/radar", label: "Radar de Mercado" },
  { href: "/calculadora", label: "Calculadora" },
  { href: "/glosario", label: "Glosario" },
];

// Registro y Admin usan un header simplificado (sin ticker ni CTA de alta),
// según el brief de rediseño: son pantallas "de salida" del flujo, no de
// navegación exploratoria.
const SIMPLE_HEADER_PREFIXES = ["/registro", "/admin"];

export function Navbar({ indicators }: { indicators: MarketIndicator[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const simple = SIMPLE_HEADER_PREFIXES.some((p) => pathname.startsWith(p));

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
            <Link
              href="/registro"
              className="rounded-[3px] bg-ink px-[18px] py-2.5 text-[13.5px] font-semibold text-background transition-colors hover:bg-brand"
            >
              Crear cuenta
            </Link>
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
            <li className="pt-2">
              <Link
                href="/registro"
                onClick={() => setOpen(false)}
                className="block rounded-[3px] bg-ink px-3 py-2 text-center text-sm font-semibold text-background"
              >
                Crear cuenta
              </Link>
            </li>
          </ul>
        </nav>
      )}

      {!simple && <TickerTape indicators={indicators} />}
    </header>
  );
}
