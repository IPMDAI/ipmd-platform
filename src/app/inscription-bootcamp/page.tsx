import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";
import { BootcampInscriptionForm } from "@/components/forms/BootcampInscriptionForm";
import { getUniverse } from "@/data/universes";
import { getUpcomingById } from "@/data/upcoming-bootcamps";

export const metadata: Metadata = {
  title: "Inscription bootcamp",
  description:
    "Demande d'inscription simplifiée aux bootcamps certifiants IPMD (UltraJobs, UltraBoost, UltraExecutive).",
};

export default async function BootcampInscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; b?: string }>;
}) {
  const { u, b } = await searchParams;
  const universe = u ? getUniverse(u) : undefined;
  const defaultUniverse =
    universe && universe.kind === "certificat" ? universe.id : "";
  // Session choisie depuis la carte « Prochains bootcamps » (facultatif).
  const session = defaultUniverse && b ? getUpcomingById(defaultUniverse, b) : undefined;

  return (
    <>
      <PageHero
        eyebrow="Bootcamps certifiants"
        title="Inscription rapide"
        description="Un formulaire court pour rejoindre nos bootcamps intensifs. Pas de dossier compliqué — l'essentiel, et notre équipe vous recontacte vite."
      />

      <Section variant="white">
        <div className="mx-auto max-w-2xl rounded-3xl bg-ipmd-light p-7 shadow-sm ring-1 ring-black/5 sm:p-9">
          <h2 className="text-xl font-extrabold tracking-tight text-ipmd-black">
            Formulaire de demande
            {universe ? ` — ${universe.name}` : ""}
          </h2>
          <p className="mt-1 text-sm text-black/60">
            Les champs marqués d&apos;un <span className="text-ipmd-red">*</span>{" "}
            sont obligatoires.
          </p>
          {session && (
            <div className="mt-4 rounded-2xl bg-white p-4 text-sm ring-1 ring-black/10">
              <p className="font-bold text-ipmd-black">{session.title}</p>
              <p className="mt-1 text-black/65">
                📅 {session.date}
                {session.volume
                  ? ` · ⏱️ Volume horaire : ${session.volume}`
                  : session.duration
                    ? ` · ⏱️ ${session.duration}`
                    : ""}
              </p>
              <p className="text-black/65">
                📍 {session.location} · 💳 {session.price} · 👥 {session.places}
              </p>
            </div>
          )}
          <div className="mt-6">
            <BootcampInscriptionForm
              defaultUniverse={defaultUniverse}
              defaultProgram={session ? `${session.title} — ${session.date.charAt(0).toLowerCase()}${session.date.slice(1)}` : ""}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
