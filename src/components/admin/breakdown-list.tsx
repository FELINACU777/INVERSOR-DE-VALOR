/** Lista de barras horizontales simples para mostrar una distribución (nivel de inversor, cómo nos conoció, órdenes por estado). */
export function BreakdownList({ items }: { items: { label: string; value: number }[] }) {
  const total = items.reduce((sum, i) => sum + i.value, 0);

  return (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const pct = total > 0 ? (item.value / total) * 100 : 0;
        return (
          <li key={item.label}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">{item.label}</span>
              <span className="font-mono text-xs font-semibold tabular-nums">{item.value}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-raised">
              <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
