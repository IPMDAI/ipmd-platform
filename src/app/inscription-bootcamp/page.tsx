import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import {
  BootcampInscriptionForm,
  type FormationOption,
} from "@/components/forms/BootcampInscriptionForm";
import { getUniverse } from "@/data/universes";
import {
  UNIVERSES_WITH_PAGES,
  bootcampFormatShort,
  getCertificate,
  getOpenUpcoming,
  getUpcomingById,
  hasFormationPages,
  type UpcomingBootcamp,
} from "@/data/upcoming-bootcamps";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";

export const metadata: Metadata = {
  title: "Demande d'inscription — Bootcamps",
  description:
    "Demande d'inscription aux Bootcamps certifiants IPMD : UltraBoost, UltraJobs, UltraExecutive et SeniorsHub.",
};

function toOption(universeId: string, b: UpcomingBootcamp): FormationOption {
  return {
    id: b.id,
    title: b.title,
    format: bootcampFormatShort(universeId, b),
    certificate: getCertificate(universeId, b),
    date: b.date,
    volume: b.volume ?? b.duration,
    location: b.location,
    price: b.price,
    slots: b.slots,
    slotsLabel: b.slotsLabel,
  };
}

/**
 * Demande d'inscription Bootcamp.
 * - ?u=<univers> : programme fixé (non modifiable), seules SES formations sont proposées.
 * - ?u=<univers>&b=<formation> : formation fixée (depuis « Demande d'inscription »).
 * - sans univers valide : choix de l'univers.
 * Les correspondances sont revérifiées côté serveur (submitBootcampInscription).
 */
export default async function BootcampInscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; b?: string }>;
}) {
  const { u, b } = await searchParams;
  const universeId = u && hasFormationPages(u) ? u : null;
  const universe = universeId ? getUniverse(universeId) : undefined;
  const brand = universeId ? getUniverseBrand(universeId) : undefined;

  // Aucun univers : choix parmi les 4 univers Bootcamps.
  if (!universeId || !universe) {
    return (
      <Section variant="white">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-ipmd-black sm:text-3xl">
            Demande d&apos;inscription — Bootcamps
          </h1>
          <p className="mt-2 text-sm text-black/60">Choisissez le programme qui vous concerne.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {UNIVERSES_WITH_PAGES.map((id) => {
              const un = getUniverse(id);
              const br = getUniverseBrand(id);
              return (
                <Link
                  key={id}
                  href={`/inscription-bootcamp?u=${id}`}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-ipmd-red/40"
                >
                  {br && (
                    <Image src={br.logo} alt="" width={44} height={44} unoptimized className="h-11 w-11 shrink-0 object-contain" />
                  )}
                  <span>
                    <span className="block font-extrabold text-ipmd-black">{un?.name}</span>
                    <span className="block text-xs text-black/55">{un?.target}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </Section>
    );
  }

  const options = getOpenUpcoming(universeId).map((x) => toOption(universeId, x));
  const locked = b ? getUpcomingById(universeId, b) : undefined;
  const unavailable = Boolean(b) && !locked;

  return (
    <>
      <div className="border-b border-neutral-200 bg-white">
        <div className="h-1 bg-ipmd-red" aria-hidden="true" />
        <Container className="flex items-center gap-3 py-4 sm:py-5">
          {brand && (
            <Image src={brand.logo} alt={`Logo ${universe.name}`} width={48} height={48} unoptimized priority className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12" />
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-ipmd-black sm:text-2xl">
              Demande d&apos;inscription
            </h1>
            <p className="text-sm text-black/55">
              {universe.name} · Bootcamps certifiants IPMD
            </p>
          </div>
        </Container>
      </div>

      <Section variant="light" compact>
        <div className="mx-auto max-w-2xl">
          {unavailable && (
            <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
              Les inscriptions à cette formation ne sont pas ouvertes pour le moment. Vous pouvez choisir une formation disponible ci-dessous.
            </p>
          )}
          <BootcampInscriptionForm
            universeId={universeId}
            universeName={universe.name}
            universeTarget={universe.target}
            options={options}
            lockedId={locked?.id}
          />
        </div>
      </Section>
    </>
  );
}
