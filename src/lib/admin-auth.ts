import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/*
 * Autenticación del panel /admin: una única contraseña compartida
 * (ADMIN_PASSWORD), sin cuentas ni roles. Suficiente para un admin único.
 *
 * La sesión es un token determinístico (hash de la contraseña + una sal fija)
 * guardado en una cookie httpOnly. No hay estado de sesión en el servidor:
 * cualquier cookie que coincida con el hash esperado es válida.
 */

export const ADMIN_COOKIE_NAME = "idv_admin";
const SESSION_SALT = "inversiondevalor-admin-session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

function sha256Hex(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function sessionToken(): string | null {
  const secret = process.env.ADMIN_PASSWORD;
  return secret ? sha256Hex(`${secret}:${SESSION_SALT}`) : null;
}

/** Compara la contraseña ingresada contra ADMIN_PASSWORD en tiempo constante. */
export function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !candidate) return false;
  return safeCompare(sha256Hex(candidate), sha256Hex(expected));
}

export async function isAdminSession(): Promise<boolean> {
  const token = sessionToken();
  if (!token) return false;
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!value) return false;
  return safeCompare(value, token);
}

/** Llamar al inicio de cualquier página/acción que requiera admin. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminSession())) redirect("/admin/login");
}

export async function createAdminSession(): Promise<void> {
  const token = sessionToken();
  if (!token) throw new Error("ADMIN_PASSWORD no está configurada en el servidor.");
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}
