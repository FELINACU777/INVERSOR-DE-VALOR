import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Creá tu usuario gratuito en inversiondevalor.",
};

export default function RegistroPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <SectionHeader
        kicker="Registro"
        title="Creá tu usuario"
        description="Guardá tus análisis favoritos y recibí los nuevos reportes apenas se publican."
      />
      <div className="mt-8 rounded-lg border border-border bg-surface p-6">
        <SignupForm />
        <p className="mt-6 text-center text-sm text-muted">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
