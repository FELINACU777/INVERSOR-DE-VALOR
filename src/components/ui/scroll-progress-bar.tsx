"use client";

import { useEffect, useState } from "react";

/**
 * Línea fina fija justo debajo del navbar (no arriba de todo: ahí quedaba
 * pegada al borde superior de la ventana y era casi invisible), que
 * muestra cuánto llevás scrolleado de la página. Solo se usa en la home por
 * ahora — es un guiño de "hay más para ver", no navegación.
 *
 * top-[68px] coincide con la altura fija del navbar (h-[68px] en
 * Navbar) — el navbar es sticky top-0 y arranca ya pegado arriba (es el
 * primer elemento del layout), así que esta barra siempre queda justo en
 * su borde inferior sin importar el scroll.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-[68px] z-[60] h-[2.5px]" aria-hidden>
      <div className="scroll-progress-fill h-full bg-brand" style={{ width: `${progress}%` }} />
    </div>
  );
}
