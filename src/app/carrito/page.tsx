"use client";

import Link from "next/link";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { SectionHeader } from "@/components/ui/section-header";
import { fmtPrice } from "@/lib/utils";
import type { Currency } from "@/lib/types";

export default function CarritoPage() {
  const { items, removeItem, totalsByCurrency } = useCart();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeader
        kicker="Carrito"
        title="Tu carrito"
        description="Los análisis que agregaste. El pago todavía no está habilitado — esta pantalla te permite revisar la selección mientras terminamos de conectar el checkout."
      />

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-16 text-center">
          <ShoppingCart className="h-8 w-8 text-faint" aria-hidden />
          <p className="text-sm text-muted">Todavía no agregaste ningún análisis.</p>
          <Link
            href="/analisis"
            className="mt-1 text-sm font-semibold text-brand hover:text-brand-hover"
          >
            Ver análisis fundamentales →
          </Link>
        </div>
      ) : (
        <div className="mt-10">
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface px-5 py-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/analisis/${item.slug}`}
                    className="block truncate font-serif text-[15px] font-medium hover:text-brand"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-faint">
                    {fmtPrice(item.price, item.currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-negative-dim hover:text-negative"
                  aria-label={`Quitar ${item.title} del carrito`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-lg border border-border bg-surface-raised px-5 py-4">
            <div className="space-y-1.5 font-mono text-sm">
              {Object.entries(totalsByCurrency).map(([currency, total]) => (
                <div key={currency} className="flex justify-between">
                  <span className="text-muted">Total {currency}</span>
                  <span className="font-semibold">
                    {fmtPrice(total ?? 0, currency as Currency)}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled
              title="El checkout de pago todavía no está conectado"
              className="mt-4 w-full cursor-not-allowed rounded-[3px] bg-ink px-5 py-3 text-sm font-semibold text-background opacity-50"
            >
              Finalizar compra — próximamente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
