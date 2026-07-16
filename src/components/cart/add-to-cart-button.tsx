"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/utils";
import type { Report } from "@/lib/types";

/** Botón "Agregar al carrito" reutilizado en la tarjeta de /analisis y en la vista individual del reporte. */
export function AddToCartButton({
  report,
  className,
}: {
  report: Report;
  className?: string;
}) {
  const { addItem, isInCart, openCart } = useCart();
  const inCart = isInCart(report.id);

  function handleClick() {
    if (!report.price || !report.currency) return;
    addItem({
      id: report.id,
      slug: report.slug,
      title: report.title,
      price: report.price,
      currency: report.currency,
    });
    // Abre el panel lateral con el carrito ya actualizado: el usuario puede
    // finalizar la compra ahí mismo, sin navegar a /carrito.
    openCart();
  }

  return (
    <button
      type="button"
      disabled={inCart}
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[3px] px-3.5 py-2 text-xs font-semibold transition-colors",
        inCart
          ? "bg-positive-dim text-positive"
          : "bg-ink text-background hover:bg-brand",
        className
      )}
    >
      {inCart ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden />
          En el carrito
        </>
      ) : (
        <>
          <ShoppingCart className="h-3.5 w-3.5" aria-hidden />
          Agregar al carrito
        </>
      )}
    </button>
  );
}
