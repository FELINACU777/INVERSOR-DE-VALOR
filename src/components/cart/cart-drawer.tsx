"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { CheckoutButton } from "@/components/cart/checkout-button";
import { fmtPrice } from "@/lib/utils";
import type { Currency } from "@/lib/types";

/**
 * Panel lateral del carrito: se abre al agregar un análisis o al tocar el
 * ícono del navbar, y deja finalizar la compra sin salir de la pantalla en
 * la que está el usuario. Montado una sola vez en layout.tsx (dentro de
 * CartProvider) para que cualquier página pueda abrirlo.
 *
 * Se renderiza siempre (nunca se desmonta): la visibilidad se controla con
 * clases de Tailwind (translate-x / opacity) para que tanto la apertura
 * como el cierre animen — si el panel se montara/desmontara según isOpen,
 * la animación de salida no se vería.
 */
export function CartDrawer() {
  const { items, removeItem, totalsByCurrency, isOpen, closeCart } = useCart();

  // Cerrar con Escape y bloquear el scroll del body mientras está abierto:
  // comportamiento esperado de cualquier panel modal.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeCart();
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, closeCart]);

  return (
    <div
      className={
        "fixed inset-0 z-[70] " + (isOpen ? "" : "pointer-events-none")
      }
      aria-hidden={!isOpen}
    >
      {/* Overlay */}
      <div
        onClick={closeCart}
        className={
          "absolute inset-0 bg-ink/50 transition-opacity duration-300 " +
          (isOpen ? "opacity-100" : "opacity-0")
        }
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={
          "absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-surface shadow-[-8px_0_24px_rgba(24,28,31,0.12)] transition-transform duration-300 ease-out sm:max-w-md " +
          (isOpen ? "translate-x-0" : "translate-x-full")
        }
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-serif text-lg font-medium tracking-tight">Tu carrito</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
          >
            <X className="h-4.5 w-4.5" aria-hidden />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart className="h-8 w-8 text-faint" aria-hidden />
            <p className="text-sm text-muted">Todavía no agregaste ningún análisis.</p>
            <Link
              href="/analisis"
              onClick={closeCart}
              className="text-sm font-semibold text-brand hover:text-brand-hover"
            >
              Ver análisis fundamentales →
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-2 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/analisis/${item.slug}`}
                      onClick={closeCart}
                      className="block truncate text-sm font-medium hover:text-brand"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-xs text-faint">
                      {fmtPrice(item.price, item.currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Quitar ${item.title} del carrito`}
                    className="flex shrink-0 h-7 w-7 items-center justify-center rounded text-muted transition-colors hover:bg-negative-dim hover:text-negative"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-border bg-surface-raised px-5 py-4">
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

              <div className="mt-4">
                <CheckoutButton />
              </div>

              <Link
                href="/carrito"
                onClick={closeCart}
                className="mt-3 block text-center text-xs font-medium text-muted transition-colors hover:text-brand"
              >
                Ver carrito completo
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
