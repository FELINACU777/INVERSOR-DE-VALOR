"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Gestión" },
  { href: "/admin/metricas", label: "Métricas" },
];

/** Pestañas del panel de admin, para moverse entre gestión operativa y métricas sin perder el header oscuro. */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      className="mx-auto flex max-w-4xl gap-1 px-4 sm:px-6"
      aria-label="Secciones de administración"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-[#aab2ac] transition-colors hover:text-background",
              active && "border-brand text-background"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
