import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

/**
 * Rafraîchit la session Supabase à chaque requête (cookies) et la rend
 * disponible aux Server Components. Appelé depuis le middleware Next.js.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Sans clés Supabase, on ne fait rien (site en mode démo).
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT : rafraîchit le token si nécessaire.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Double authentification : un compte qui a activé un code (application
  // d'authentification) doit le saisir avant d'accéder à son espace.
  const path = request.nextUrl.pathname;
  if (user && (path.startsWith("/espace") || path.startsWith("/api/tutor") || path.startsWith("/api/daily-summary"))) {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      if (path.startsWith("/api/")) {
        return NextResponse.json({ error: "Code de double authentification requis." }, { status: 401 });
      }
      const url = request.nextUrl.clone();
      url.pathname = "/connexion/verification";
      url.search = "";
      const redirect = NextResponse.redirect(url);
      response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
      return redirect;
    }
  }

  return response;
}
