"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Currency } from "@/lib/types";

/*
 * Carrito de compras — solo UI por ahora (sin pasarela de pago conectada).
 * Se guarda en localStorage: sobrevive a recargar la página, pero es
 * exclusivamente del navegador (no hay backend involucrado todavía). Cuando
 * se sume el checkout real, este Context es el punto de enganche natural:
 * "vaciar carrito" pasa a disparar el pago en vez de solo limpiar el estado.
 */

export interface CartItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  currency: Currency;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  totalsByCurrency: Partial<Record<Currency, number>>;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  isInCart: (id: string) => boolean;
  clear: () => void;
  /** Panel lateral del carrito (ver CartDrawer): se abre solo al agregar un
   * ítem o al tocar el ícono del navbar, para que comprar no requiera salir
   * de la pantalla en la que está el usuario. /carrito sigue existiendo
   * como vista completa, para revisar o modificar con más calma. */
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "idv_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Se lee localStorage solo en el cliente, después del primer render, para
  // evitar el clásico mismatch de hidratación entre servidor y navegador.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // localStorage corrupto o deshabilitado: seguimos con carrito vacío.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const totalsByCurrency: Partial<Record<Currency, number>> = {};
    for (const item of items) {
      totalsByCurrency[item.currency] = (totalsByCurrency[item.currency] ?? 0) + item.price;
    }
    return {
      items,
      count: items.length,
      totalsByCurrency,
      addItem: (item) =>
        setItems((prev) => (prev.some((i) => i.id === item.id) ? prev : [...prev, item])),
      removeItem: (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
      isInCart: (id) => items.some((i) => i.id === id),
      clear: () => setItems([]),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>.");
  return ctx;
}
