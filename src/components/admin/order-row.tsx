import { Check, Phone, X } from "lucide-react";
import { approveOrder, rejectOrder } from "@/app/admin/actions";
import { fmtPrice, timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AdminOrder } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";

const STATUS_LABEL: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  pagada: "Pagada",
  rechazada: "Rechazada",
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pendiente: "bg-warning-dim text-warning border-warning/30",
  pagada: "bg-positive-dim text-positive border-positive/30",
  rechazada: "bg-negative-dim text-negative border-negative/30",
};

export function OrderRow({ order }: { order: AdminOrder }) {
  const totalsByCurrency = new Map<string, number>();
  for (const item of order.items) {
    totalsByCurrency.set(
      item.currency,
      (totalsByCurrency.get(item.currency) ?? 0) + Number(item.price)
    );
  }

  return (
    <li className="rounded border border-border bg-surface px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold">{order.orderNumber}</span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
                STATUS_STYLES[order.status]
              )}
            >
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          {order.buyerName && (
            <p className="mt-1 truncate text-sm font-medium text-foreground">
              {order.buyerName}
            </p>
          )}
          <p className="mt-0.5 truncate text-sm text-muted">{order.buyerEmail}</p>
          {order.buyerPhone && (
            <a
              href={`tel:${order.buyerPhone}`}
              className="mt-0.5 inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-brand"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {order.buyerPhone}
            </a>
          )}
          <p className="mt-0.5 font-mono text-xs text-faint">
            {timeAgo(order.createdAt)}
            {order.approvedAt && ` · resuelta ${timeAgo(order.approvedAt)}`}
          </p>
        </div>

        {order.status === "pendiente" && (
          <div className="flex shrink-0 gap-2">
            <form action={approveOrder.bind(null, order.id)}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded bg-positive-dim px-3 py-1.5 text-xs font-semibold text-positive transition-colors hover:opacity-80"
              >
                <Check className="h-3.5 w-3.5" aria-hidden />
                Aprobar
              </button>
            </form>
            <form action={rejectOrder.bind(null, order.id)}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded bg-negative-dim px-3 py-1.5 text-xs font-semibold text-negative transition-colors hover:opacity-80"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                Rechazar
              </button>
            </form>
          </div>
        )}
      </div>

      <ul className="mt-3 space-y-1 border-t border-border pt-3">
        {order.items.map((item) => (
          <li key={item.reportId} className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-foreground/90">{item.reportTitle}</span>
            <span className="shrink-0 font-mono text-xs text-faint">
              {fmtPrice(item.price, item.currency)}
            </span>
          </li>
        ))}
      </ul>

      {totalsByCurrency.size > 0 && (
        <div className="mt-2 flex flex-wrap justify-end gap-x-4 border-t border-border pt-2 font-mono text-xs">
          {Array.from(totalsByCurrency.entries()).map(([currency, total]) => (
            <span key={currency} className="text-muted">
              Total {currency}:{" "}
              <span className="font-semibold text-foreground">
                {fmtPrice(total, currency as "ARS" | "USD")}
              </span>
            </span>
          ))}
        </div>
      )}
    </li>
  );
}
