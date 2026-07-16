"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

/**
 * Ícono de carrito con contador, para el navbar. Abre el panel lateral (ver
 * CartDrawer) en vez de navegar a /carrito — esa página sigue existiendo
 * como vista completa, alcanzable desde el propio panel.
 */
export function CartButton() {
  const { count, openCart } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      className="relative flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:text-foreground"
      aria-label={count > 0 ? `Carrito, ${count} análisis` : "Carrito"}
    >
      <ShoppingCart className="h-[18px] w-[18px]" aria-hidden />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand font-mono text-[10px] font-semibold text-background">
          {count}
        </span>
      )}
    </button>
  );
}
