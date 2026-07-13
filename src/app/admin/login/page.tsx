import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Acceso administrador",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col justify-center px-4 py-24 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Acceso administrador</h1>
      <p className="mt-2 text-sm text-muted">
        Ingresá la contraseña para gestionar los análisis publicados.
      </p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </div>
  );
}
