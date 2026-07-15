"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { checkout } from "@/app/carrito/actions";

/**
 * Botón "Finalizar compra" del carrito: crea la orden en el servidor y
 * redirige a WhatsApp con el mensaje ya armado. Si el usuario no está
 * logueado, el propio server action lo manda a /login y vuelve acá después.
 */
export function CheckoutButton() {
  const { items, clear } = useCart();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCheckout() {
    setError(null);
    startTransition(async () => {
      const result = await checkout(items.map((item) => item.id));
      if (result?.error) {
        setError(result.error);
        return;
      }
      if (result?.whatsappUrl) {
        // Vaciamos el carrito local recién cuando la orden ya quedó creada
        // en la base — si algo falla antes, el usuario no pierde su selección.
        clear();
        window.location.href = result.whatsappUrl;
      }
    });
  }

  return (
    <div>
      {error && (
        <p className="mb-3 rounded border border-negative/40 bg-negative-dim/60 px-4 py-3 text-sm leading-relaxed">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={pending || items.length === 0}
        className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-ink px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-brand disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Finalizar compra
      </button>
      <p className="mt-2 text-center text-xs text-faint">
        Se abre WhatsApp para coordinar el pago por transferencia.
      </p>
    </div>
  );
}
