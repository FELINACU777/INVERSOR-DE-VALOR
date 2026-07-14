"use client";

import { useEffect, useRef, useState, type ElementType, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Envoltorio de "scroll reveal": fade + slide-up cuando el contenido entra
 * en el viewport (clase .reveal / .is-visible definidas en globals.css).
 *
 * Por qué un Client Component: IntersectionObserver es una API del
 * navegador, no existe en el servidor. El resto del componente que envuelve
 * (ej. SectionHeader) sigue pudiendo ser un Server Component — solo este
 * wrapper necesita "use client".
 *
 * `as` permite elegir la etiqueta HTML (div, section, etc.) para no romper
 * la semántica de la página cuando se usa dentro de un <main>.
 */
export function Reveal<T extends ElementType = "div">({
  children,
  className,
  as,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "children" | "className" | "as">) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={cn("reveal", visible && "is-visible", className)} {...rest}>
      {children}
    </Tag>
  );
}
