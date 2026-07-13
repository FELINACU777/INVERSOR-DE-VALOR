"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/analisis", label: "Análisis" },
  { href: "/radar", label: "Radar de Mercado" },
  { href: "/calculadora", label: "Calculadora" },
  { href: "/glosario", label: "Glosario" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <TrendingUp className="h-5 w-5 text-brand" aria-hidden />
          <span className="text-[15px] font-semibold tracking-tight">
            inversion<span className="text-brand">de</span>valor
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-raised hover:text-foreground",
                pathname.startsWith(link.href) && "bg-surface-raised text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/registro"
            className="ml-3 rounded bg-brand px-3.5 py-1.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Crear cuenta
          </Link>
        </nav>

        <button
          type="button"
          className="rounded p-2 text-muted hover:text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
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
                className="block rounded bg-brand px-3 py-2 text-center text-sm font-medium text-background"
              >
                Crear cuenta
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
