import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Ingresá a tu cuenta de inversiondevalor.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <SectionHeader
        kicker="Acceso"
        title="Iniciá sesión"
        description="Entrá con tu email y contraseña para comprar análisis y acceder a tus compras."
      />
      <div className="mt-8 rounded-lg border border-border bg-surface p-6">
        <LoginForm next={next} />
        <p className="mt-6 text-center text-sm text-muted">
          ¿Todavía no tenés cuenta?{" "}
          <Link href="/registro" className="font-medium text-brand hover:underline">
            Creá una acá
          </Link>
        </p>
      </div>
    </div>
  );
}
