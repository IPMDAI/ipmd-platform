import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { EventCard } from "@/components/sections/EventCard";
import { EventInscriptionForm } from "@/components/forms/EventInscriptionForm";
import { getUniverse } from "@/data/universes";
import { getEventById } from "@/data/events-2027";
import { isRegistrationOpen } from "@/data/content-status";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";

export const metadata: Metadata = {
  title: "Inscription à un événement",
  description: "Inscription aux événements IPMD : Apéros Digital & E-Business, masterclass, webinaires et rencontres.",
  robots: { index: false },
};

/**
 * Inscription à un événement (?u=<univers>&e=<événement>) — distincte des Bootcamps.
 * Formulaire affiché uniquement si les inscriptions de l'événement sont ouvertes ;
 * le serveur revérifie tout (submitEventRegistration).
 */
export default async function EventInscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; e?: string }>;
}) {
  const { u = "", e = "" } = await searchParams;
  const event = getEventById(u, e);
  const universe = event ? getUniverse(u) : undefined;
  const brand = event ? getUniverseBrand(u) : undefined;

  if (!event || !universe) {
    return (
      <Section variant="light">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center ring-1 ring-neutral-200">
          <p className="text-lg font-extrabold text-ipmd-black">Événement introuvable</p>
          <p className="mt-2 text-sm text-neutral-600">Cet événement n&apos;existe pas ou n&apos;est plus proposé.</p>
          <Link href="/" className="mt-4 inline-block text-sm font-semibold text-ipmd-red hover:underline">← Retour à l&apos;accueil</Link>
        </div>
      </Section>
    );
  }

  const open = isRegistrationOpen(event.status);

  return (
    <>
      <div className="border-b border-neutral-200 bg-white">
        <div className="h-1 bg-ipmd-red" aria-hidden="true" />
        <Container className="flex items-center gap-3 py-4 sm:py-5">
          {brand && (
            <Image src={brand.logo} alt={`Logo ${universe.name}`} width={48} height={48} unoptimized priority className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12" />
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-ipmd-black sm:text-2xl">Inscription à un événement</h1>
            <p className="text-sm text-black/55">{universe.name} · événement sans certification</p>
          </div>
        </Container>
      </div>

      <Section variant="light" compact>
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <EventCard e={event} hideAction />
          </div>
          <div>
            {open ? (
              <EventInscriptionForm
                universeId={u}
                eventId={event.id}
                askOrganization={u === "ultraboost" || u === "ultraexecutive"}
              />
            ) : (
              <div className="rounded-2xl bg-white p-6 ring-1 ring-neutral-200">
                <p className="text-lg font-extrabold text-ipmd-black">Les inscriptions ne sont pas encore ouvertes</p>
                <p className="mt-2 text-sm text-neutral-600">
                  La date, le lieu et les modalités de cet événement seront annoncés prochainement. Revenez bientôt
                  ou suivez-nous pour être informé(e) de l&apos;ouverture des inscriptions.
                </p>
                <Link href={`/${u}`} className="mt-4 inline-block text-sm font-semibold text-ipmd-red hover:underline">
                  ← Retour à {universe.name}
                </Link>
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
