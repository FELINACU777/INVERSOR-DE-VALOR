/**
 * Mini-gráfico de línea (sparkline) puramente decorativo/orientativo, sin
 * ejes ni tooltip. Server Component: no necesita interactividad, solo el
 * "dibujado" animado vía CSS (clase .draw-in + atributo pathLength, que
 * normaliza la longitud del trazo SVG a 100 unidades sin tener que calcular
 * la longitud real del path a mano).
 */
function buildPath(values: number[], width: number, height: number, padding: number): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = (width - padding * 2) / (values.length - 1);

  const points = values.map((v, i) => {
    const x = padding + i * stepX;
    const y = padding + (height - padding * 2) * (1 - (v - min) / range);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });

  return `M${points.join(" L")}`;
}

export function Sparkline({
  data,
  width = 320,
  height = 72,
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  className?: string;
}) {
  if (data.length < 2) return null;

  const padding = 4;
  const path = buildPath(data, width, height, padding);
  const up = data[data.length - 1] >= data[0];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d={path}
        pathLength={100}
        stroke={up ? "var(--positive)" : "var(--negative)"}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="draw-in"
        style={{ "--draw-length": 100 } as React.CSSProperties}
      />
    </svg>
  );
}
