"use client";

import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

/**
 * Envoltorio con parallax sutil al mouse (rotación 3D leve, máx ~6deg): se
 * usa en la tarjeta oscura del hero para que se sienta "viva" sin exagerar.
 * Respeta prefers-reduced-motion consultando matchMedia antes de aplicar
 * cualquier transform — si el usuario lo pidió, el mousemove no hace nada.
 */
export function TiltCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) scale3d(1.012,1.012,1.012)`,
    });
  }

  function handleLeave() {
    setStyle({ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)" });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      style={{ transition: "transform .25s ease-out", willChange: "transform", ...style }}
    >
      {children}
    </div>
  );
}
