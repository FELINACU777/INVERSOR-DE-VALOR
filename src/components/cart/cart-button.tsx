"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

/** Ícono de carrito con contador, para el navbar. */
export function CartButton() {
  const { count } = useCart();

  return (
    <Link
      href="/carrito"
      className="relative flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:text-foreground"
      aria-label={count > 0 ? `Carrito, ${count} análisis` : "Carrito"}
    >
      <ShoppingCart className="h-[18px] w-[18px]" aria-hidden />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand font-mono text-[10px] font-semibold text-background">
          {count}
        </span>
      )}
    </Link>
  );
}
