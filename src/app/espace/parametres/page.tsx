import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { Container } from "@/components/ui/Container";
import { ProfileSettings } from "@/components/espace/ProfileSettings";
import { roleLabels } from "@/lib/dashboards";

export const metadata: Metadata = {
  title: "Paramètres",
};

export default async function ParametresPage() {
  const { supabase, userId } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "full_name, email, role, birth_date, birth_place, avatar_url, profession, fonction, entreprise, ville, pays, comm_opt_commercial"
    )
    .eq("id", userId)
    .single();

  const role = profile?.role ?? "etudiant";
  const parent =
    role === "parent"
      ? {
          profession: profile?.profession ?? null,
          fonction: profile?.fonction ?? null,
          entreprise: profile?.entreprise ?? null,
          ville: profile?.ville ?? null,
          pays: profile?.pays ?? null,
          commOptCommercial: profile?.comm_opt_commercial ?? false,
        }
      : undefined;

  return (
    <section className="min-h-[70vh] bg-ipmd-light">
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/espace"
            className="text-sm font-semibold text-black/50 transition-colors hover:text-ipmd-red"
          >
            ← Retour à l&apos;espace
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ipmd-black">
            Paramètres
          </h1>
          <p className="mt-1 text-sm text-black/55">
            Gère ton profil et ton mot de passe.
          </p>

          <Link
            href="/espace/securite"
            className="mt-6 flex items-center justify-between rounded-2xl bg-white p-4 text-sm font-semibold text-ipmd-black ring-1 ring-black/5 transition-colors hover:ring-ipmd-red/40"
          >
            <span>🔐 Sécurité du compte — double authentification</span>
            <span className="text-ipmd-red">→</span>
          </Link>

          <div className="mt-8">
            <ProfileSettings
              userId={userId}
              fullName={profile?.full_name ?? ""}
              email={profile?.email ?? ""}
              roleLabel={roleLabels[role] ?? role}
              birthDate={profile?.birth_date ?? null}
              birthPlace={profile?.birth_place ?? null}
              avatarUrl={profile?.avatar_url ?? null}
              parent={parent}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
