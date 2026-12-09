import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import {
  allBootcampSlugs,
  bootcampPath,
  getCertificate,
  getUpcomingBySlug,
  getUpcomingGroups,
  isBootcampOpen,
  shareTitle,
} from "@/data/upcoming-bootcamps";
import { THEMES } from "@/components/ultraboost/bootcamp-theme";
import { BootcampKeyInfo, BootcampProgramme, closedStatusLabel, inscriptionHref } from "@/components/ultraboost/BootcampDetails";
import { ShareButton } from "@/components/ultraboost/ShareButton";
import { LineIcon } from "@/components/ultraboost/LineIcon";
import { getUniverseBrand } from "@/components/ultraboost/universe-brand";
import { getUniverse } from "@/data/universes";

/**
 * Page publique d'une formation, commune aux univers au design moderne
 * (UltraBoost, UltraJobs, UltraExecutive, SeniorsHub) : /<univers>/formations/<slug>.
 * Générée automatiquement pour CHAQUE formation publiée ; les brouillons et les
 * adresses inconnues renvoient une page 404. Contenu lu dans
 * src/data/upcoming-bootcamps.ts (aucune duplication). Chaque univers a une
 * route fine (src/app/<univers>/formations/[slug]/page.tsx) qui appelle ce module.
 */
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ipmd.pro";

export type FormationParams = { params: Promise<{ slug: string }> };
type Params = FormationParams;

const nameOf = (U: string) => getUniverse(U)?.name ?? "IPMD";

/** Adresses à générer (actuelles + anciennes) pour un univers. */
export function formationStaticParams(U: string) {
  return allBootcampSlugs(U).map((slug) => ({ slug }));
}

function shorten(v: string, max = 158): string {
  return v.length <= max ? v : `${v.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export async function formationMetadata(U: string, { params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const found = getUpcomingBySlug(U, slug);
  if (!found) return {};
  const b = found.bootcamp;
  const path = bootcampPath(U, b);
  const certificate = getCertificate(U, b);
  const title = shareTitle(b.title);
  const description = shorten(certificate ? `${certificate}. ${b.description}` : b.description);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: `IPMD — ${nameOf(U)}`,
      url: path,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function FormationPage({ U, params }: Params & { U: string }) {
  const { slug } = await params;
  const found = getUpcomingBySlug(U, slug);
  if (!found) notFound();
  const b = found.bootcamp;
  // Ancienne adresse : renvoi définitif vers l'adresse actuelle (le lien partagé reste valide).
  if (found.redirect) permanentRedirect(bootcampPath(U, b));

  const t = THEMES.light;
  const format = getUpcomingGroups(U)?.formats.find((f) => f.id === b.format);
  const certificate = getCertificate(U, b);
  const path = bootcampPath(U, b);
  const name = nameOf(U);
  const brand = getUniverseBrand(U);
  const groups = getUpcomingGroups(U);
  const shareText = shareTitle(b.title);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: b.title,
    description: b.description,
    url: `${SITE}${path}`,
    ...(b.image ? { image: `${SITE}${encodeURI(b.image)}` } : {}),
    provider: { "@type": "EducationalOrganization", name: "IPMD", sameAs: "https://www.ipmd.pro" },
    ...(certificate ? { educationalCredentialAwarded: certificate } : {}),
    inLanguage: "fr",
  };

  return (
    <div className="bg-white">
      <div className="h-1 bg-ipmd-red" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Identité de l'univers + fil d'Ariane */}
      <div className="border-b border-neutral-200">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3 sm:py-4">
          <Link href={`/${U}`} className="flex items-center gap-3">
            {brand ? (
              <>
                <Image
                  src={brand.logo}
                  alt={`Logo ${name}`}
                  width={44}
                  height={44}
                  unoptimized
                  priority
                  className="h-10 w-10 shrink-0 shadow-sm sm:h-11 sm:w-11"
                />
                <span className="leading-none">
                  <span className="block text-xl font-extrabold tracking-tight sm:text-2xl" style={{ color: brand.nameColor }}>
                    {name}
                  </span>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                    {brand.tagline} <span className="text-ipmd-red">·</span> IPMD
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10">
                  <Image src="/logo-ipmd.png" alt="Logo IPMD" width={44} height={44} className="h-full w-full object-contain" />
                </span>
                <span className="leading-none">
                  <span className="block text-xl font-extrabold tracking-tight text-ipmd-black sm:text-2xl">{name}</span>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                    Bootcamps <span className="text-ipmd-red">·</span> IPMD
                  </span>
                </span>
              </>
            )}
          </Link>
          <nav aria-label="Fil d'Ariane" className="text-xs text-neutral-500">
            <Link href={`/${U}`} className="hover:text-ipmd-red">{name}</Link>
            <span className="mx-1.5">›</span>
            <span>{groups?.label ?? "Prochains bootcamps"}</span>
            {format && (
              <>
                <span className="mx-1.5">›</span>
                <span className="font-semibold text-neutral-700">{format.label}</span>
              </>
            )}
          </nav>
        </Container>
      </div>

      <Container className="py-6 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          {/* Image */}
          <div>
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-amber-50 shadow-sm">
              {b.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.image} alt={b.title} className="aspect-[16/10] w-full bg-neutral-100 object-contain" />
              )}
              <div className="h-[3px] bg-amber-400" aria-hidden="true" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ipmd-black">
                {b.badge}
              </span>
              {b.pedagogy && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ipmd-red ring-1 ring-ipmd-red/25">
                  {b.pedagogy}
                </span>
              )}
            </div>
          </div>

          {/* Intitulé, certificat, infos clés, boutons */}
          <div>
            {format && (
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-ipmd-red">
                <LineIcon name={format.icon} className="h-4 w-4" /> {format.label}
              </p>
            )}
            <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight text-ipmd-red sm:text-4xl">{b.title}</h1>
            {certificate && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-neutral-50 px-3 py-1 text-sm font-bold text-neutral-800 ring-1 ring-neutral-200">
                <LineIcon name="graduation" className="h-4 w-4 text-ipmd-red" /> {certificate}
              </p>
            )}
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-700">{b.description}</p>

            <div className="mt-5">
              <BootcampKeyInfo b={b} universeId={U} t={t} />
            </div>

            {b.slots.length > 0 && <div className="mt-3 rounded-xl bg-neutral-50 p-4 text-sm ring-1 ring-neutral-200/80">
              <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                <LineIcon name="clock" className="mr-1 inline-block h-3.5 w-3.5 align-[-2px] text-ipmd-red" />
                {b.slotsLabel ?? "Sessions disponibles (au choix)"}
              </p>
              <ul className="mt-1 space-y-0.5 font-semibold text-neutral-900">
                {b.slots.map((s) => (
                  <li key={s}><span className="text-neutral-400">•</span> {s}</li>
                ))}
              </ul>
              {b.slotsNote && <p className="mt-1 text-xs text-neutral-500">{b.slotsNote}</p>}
            </div>}

            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {isBootcampOpen(b) ? (
              <Link
                href={inscriptionHref(U, b)}
                className="rounded-full border border-ipmd-red bg-ipmd-red px-5 py-3 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-ipmd-red-dark"
              >
                Demande d&apos;inscription
              </Link>
              ) : (
                <span aria-disabled="true" className="rounded-full rounded-full border border-neutral-300 bg-neutral-100 px-5 py-3 text-center text-sm font-bold text-neutral-600">
                  {closedStatusLabel(b)}
                </span>
              )}
              <a
                href="#programme"
                className="rounded-full border border-ipmd-red bg-white px-5 py-3 text-center text-sm font-semibold text-ipmd-red transition-colors hover:bg-ipmd-red/5"
              >
                Consulter le programme
              </a>
              <ShareButton path={path} title={shareText} text={shareText} variant="outline" />
            </div>
          </div>
        </div>

        {/* Programme complet */}
        <section
          id="programme"
          className="mx-auto mt-10 max-w-3xl scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <h2 className="text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl">
            Programme de la formation
          </h2>
          <BootcampProgramme b={b} universeId={U} t={t} hideSlots />

          <div className="mt-6 flex flex-col gap-2 border-t border-neutral-200 pt-5 sm:flex-row">
            {isBootcampOpen(b) ? (
            <Link
              href={inscriptionHref(U, b)}
              className="flex-1 rounded-full border border-ipmd-red bg-ipmd-red px-5 py-3 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-ipmd-red-dark"
            >
              Demande d&apos;inscription
            </Link>
            ) : (
              <span aria-disabled="true" className="flex-1 rounded-full border border-neutral-300 bg-neutral-100 px-5 py-3 text-center text-sm font-bold text-neutral-600">
                {closedStatusLabel(b)}
              </span>
            )}
            <ShareButton path={path} title={shareText} text={shareText} variant="solid" />
          </div>
        </section>

        <p className="mt-8 text-center text-sm">
          <Link href={`/${U}`} className="font-semibold text-ipmd-red hover:underline">
            ← Voir tous les Bootcamps {name}
          </Link>
        </p>
      </Container>
    </div>
  );
}
