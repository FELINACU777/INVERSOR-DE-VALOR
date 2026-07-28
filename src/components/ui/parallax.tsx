"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Envoltorio de parallax liviano (Opción A del plan: sin librería de
 * animación, mismo patrón de scroll listener + requestAnimationFrame que ya
 * usan ScrollProgressBar/FloatingCtaBar). Desplaza su contenido en Y de
 * forma proporcional al scroll de la página, con un tope (maxOffset): el
 * elemento "queda atrás" respecto al resto del contenido, que scrollea a
 * velocidad normal — es lo que da la sensación de profundidad.
 *
 * Usa window.scrollY directo (no la posición del propio elemento vía
 * getBoundingClientRect): como hoy solo se usa en el hero, que arranca
 * siempre pegado arriba de la página, alcanza y evita el problema de leer
 * la posición de un elemento que uno mismo está moviendo con transform.
 *
 * A propósito es un <div> separado del contenido que envuelve: si el hijo
 * (ej. TiltCard) ya tiene su propio transform vía mouse, cada efecto vive
 * en su propio nodo del DOM y se combinan sin pisarse. Por el mismo motivo,
 * no poner acá ninguna clase de animación de entrada (fade-up): esa tiene
 * que ir en otro nodo más externo para no competir por la propiedad
 * transform con este.
 */
export function Parallax({
  children,
  speed = 0.15,
  maxOffset = 50,
  className,
}: {
  children: ReactNode;
  speed?: number;
  maxOffset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ticking = false;

    function update() {
      ticking = false;
      setOffset(Math.min(Math.max(0, window.scrollY) * speed, maxOffset));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [speed, maxOffset]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ transform: `translateY(${offset}px)`, willChange: "transform" }}
    >
      {children}
    </div>
  );
}
