import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { Container } from "@/components/ui/Container";
import { MfaSetup } from "@/components/espace/MfaSetup";

export const metadata: Metadata = { title: "Sécurité du compte" };

export default async function SecuritePage() {
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
  const staff = ["super_admin", "admin", "directeur_etudes", "pedagogie", "scolarite"].includes(profile?.role ?? "");

  return (
    <section className="min-h-[70vh] bg-ipmd-light">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <Link href="/espace/parametres" className="text-sm font-semibold text-black/50 transition-colors hover:text-ipmd-red">
            ← Paramètres
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ipmd-black">Sécurité du compte</h1>
          <p className="mt-1 text-sm text-black/55">
            Double authentification : en plus du mot de passe, un code à 6 chiffres généré par une application
            (Google Authenticator, Microsoft Authenticator, 1Password…) est demandé à chaque connexion.
            {staff && <strong className="text-ipmd-black"> Fortement recommandée pour les comptes de l&apos;administration.</strong>}
          </p>
          <div className="mt-8">
            <MfaSetup />
          </div>
        </div>
      </Container>
    </section>
  );
}
