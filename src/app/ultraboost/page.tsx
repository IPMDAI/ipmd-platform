import type { Metadata } from "next";
import { UltraBoostHero } from "@/components/ultraboost/UltraBoostHero";
import { UniverseVideo } from "@/components/sections/UniverseVideo";
import { Button } from "@/components/ui/Button";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { BootcampFormulas } from "@/components/sections/BootcampFormulas";
import { ExperienceWorkspace } from "@/components/sections/ExperienceWorkspace";
import { getUniverse } from "@/data/universes";
import { loadPublicWizardCatalog } from "@/lib/wizard-catalog";
import { certFormulaItems } from "@/components/wizard/project";

export const revalidate = 300;

const META_TITLE = "UltraBoost — Executive Bootcamps";
const META_DESCRIPTION =
  "Bootcamps certifiants UltraBoost pour cadres, dirigeants, managers et professionnels : management & IA, finance, data, RH, marketing, cybersécurité, no-code… Formats présentiel, distance, hybride et sur-mesure.";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: "/ultraboost" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "IPMD",
    url: "/ultraboost",
    title: META_TITLE,
    description: META_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION },
};

export default async function UltraBoostPage() {
  const u = getUniverse("ultraboost");
  const catalog = await loadPublicWizardCatalog();

  return (
    <>
      <UltraBoostHero
        eyebrow={`${u?.icon ?? "⚡"} ${u?.tagline ?? "Bootcamps certifiants"}`}
        description={
          u?.description ??
          "Bootcamps intensifs et certifiants pour accélérer la montée en compétence des professionnels."
        }
      >
        <Button href="/inscription-bootcamp?u=ultraboost">Demander une admission</Button>
      </UltraBoostHero>

      <ExperienceWorkspace universeId="ultraboost" />

      <BootcampFormulas
        universeId="ultraboost"
        dbFormulas={certFormulaItems(catalog, "ultraboost")}
        showDisclaimer={false}
      />

      {/* Carrousel / vidéos : sous le catalogue, image entière (aucun texte coupé). */}
      <UniverseVideo universeId="ultraboost" fit="contain" />

      <CtaBanner
        plain
        title="Prêt à booster votre carrière ?"
        description="Choisissez votre bootcamp et déposez votre demande d'admission — notre équipe vous recontacte rapidement."
        primary={{ label: "Demander une admission", href: "/inscription-bootcamp?u=ultraboost" }}
      />
    </>
  );
}
