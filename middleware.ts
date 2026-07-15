import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/*
 * Sin este middleware, la cookie de sesión de Supabase Auth puede quedar
 * vencida sin que nadie la refresque: el usuario aparece deslogueado de
 * golpe aunque haya iniciado sesión hace poco. Esto corre en cada request
 * (salvo assets estáticos, ver `matcher` abajo) y renueva el token si está
 * por expirar — es el patrón oficial de @supabase/ssr para Next.js App
 * Router, no algo particular de este proyecto.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // No usamos el resultado acá: el solo hecho de llamar a getUser() hace que
  // el cliente refresque el token y reescriba la cookie si hace falta.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
