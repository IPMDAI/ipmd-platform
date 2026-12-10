import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { MfaChallenge } from "@/components/auth/MfaChallenge";
import { signOut } from "@/lib/auth-actions";

export const metadata = { title: "Vérification en deux étapes", robots: { index: false } };

/** 2e étape de connexion : code à 6 chiffres de l'application d'authentification. */
export default async function VerificationPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/connexion");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aal || aal.nextLevel !== "aal2" || aal.currentLevel === "aal2") redirect("/espace");

  return (
    <section className="bg-ipmd-light">
      <Container className="flex min-h-[80vh] items-center justify-center py-16">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 ring-black/5">
          <div className="mb-4 flex justify-center">
            <Logo hideText />
          </div>
          <h1 className="text-center text-2xl font-extrabold tracking-tight text-ipmd-black">Vérification en deux étapes</h1>
          <p className="mt-1 text-center text-sm text-black/60">
            Saisissez le code à 6 chiffres affiché par votre application d&apos;authentification.
          </p>
          <MfaChallenge />
          <form action={signOut} className="mt-6 text-center">
            <button type="submit" className="text-sm font-semibold text-black/50 underline hover:text-ipmd-black">
              Annuler et se déconnecter
            </button>
          </form>
        </div>
      </Container>
    </section>
  );
}
