import type { Metadata } from "next";
import { UltraBoostHero } from "@/components/ultraboost/UltraBoostHero";
import { UniverseVideo } from "@/components/sections/UniverseVideo";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { BootcampFormulas } from "@/components/sections/BootcampFormulas";
import { UltraJobsCatalog } from "@/components/ultrajobs/UltraJobsCatalog";
import { ExperienceWorkspace } from "@/components/sections/ExperienceWorkspace";
import { getUniverse } from "@/data/universes";
import { loadPublicWizardCatalog } from "@/lib/wizard-catalog";
import { certUniqueItems, certFormulaItems } from "@/components/wizard/project";

export const revalidate = 300;

const META_TITLE = "UltraJobs — Bootcamps métiers à l'ère de l'IA";
const META_DESCRIPTION =
  "Des bootcamps certifiants et 100% pratiques pour les jeunes de 18 à 30 ans, organisés par métier : marketing, design, dev, IA, data, e-commerce, support et transformation digitale.";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: "/ultrajobs" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "IPMD",
    url: "/ultrajobs",
    title: META_TITLE,
    description: META_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION },
};

export default async function UltraJobsPage() {
  const u = getUniverse("ultrajobs");
  const catalog = await loadPublicWizardCatalog();
  const items = certUniqueItems(catalog, "ultrajobs");

  return (
    <>
      <UltraBoostHero
        universeId="ultrajobs"
        name={u?.name ?? "UltraJobs"}
        eyebrow={`${u?.icon ?? "🚀"} ${u?.tagline ?? "Bootcamps jeunes à l'ère de l'IA"}`}
        description={
          u?.description ??
          "Des bootcamps certifiants, courts et 100% pratiques pour devenir employable et opérationnel dans les métiers du digital et de l'IA."
        }
      >
        <Button href="/inscription-bootcamp?u=ultrajobs">Demander une admission</Button>
      </UltraBoostHero>

      <ExperienceWorkspace universeId="ultrajobs" />

      <BootcampFormulas universeId="ultrajobs" dbFormulas={certFormulaItems(catalog, "ultrajobs")} />

      <Section variant="white">
        <h2 className="text-2xl font-extrabold tracking-tight text-ipmd-black sm:text-3xl">
          Nos bootcamps métiers, par domaine
        </h2>
        <p className="mt-2 max-w-2xl text-black/60">
          Des formats courts, intensifs et orientés résultats — un métier concret, prêt pour l&apos;emploi.
        </p>
        <div className="mt-10">
          <UltraJobsCatalog items={items} />
        </div>
      </Section>

      {/* Carrousel / vidéos : sous le catalogue, image entière (aucun texte coupé). */}
      <UniverseVideo universeId="ultrajobs" fit="contain" />

      <CtaBanner
        title="Prêt à décrocher votre métier digital ?"
        description="Choisissez votre bootcamp et déposez votre demande d'admission — formation courte, certifiante et orientée employabilité."
        primary={{ label: "Demander une admission", href: "/inscription-bootcamp?u=ultrajobs" }}
      />
    </>
  );
}
