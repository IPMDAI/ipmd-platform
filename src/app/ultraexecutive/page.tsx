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

const META_TITLE = "UltraExecutive — Bootcamps dirigeants";
const META_DESCRIPTION =
  "Bootcamps premium UltraExecutive pour dirigeants et décideurs : transformation digitale, stratégie IA, gouvernance, leadership, finance stratégique, cyber-résilience. Certificat d'Élite.";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: "/ultraexecutive" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "IPMD",
    url: "/ultraexecutive",
    title: META_TITLE,
    description: META_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION },
};

export default async function UltraExecutivePage() {
  const u = getUniverse("ultraexecutive");
  const catalog = await loadPublicWizardCatalog();

  return (
    <>
      <UltraBoostHero
        universeId="ultraexecutive"
        name={u?.name ?? "UltraExecutive"}
        eyebrow={`${u?.icon ?? "👑"} ${u?.tagline ?? "Bootcamps premium — dirigeants"}`}
        description={
          u?.description ??
          "Bootcamps premium pour accompagner les dirigeants dans la transformation digitale, l'IA et la gouvernance."
        }
      >
        <Button href="/inscription-bootcamp?u=ultraexecutive">Demander une admission</Button>
      </UltraBoostHero>

      <ExperienceWorkspace universeId="ultraexecutive" />

      <BootcampFormulas universeId="ultraexecutive" dbFormulas={certFormulaItems(catalog, "ultraexecutive")} />

      {/* Carrousel / vidéos : sous le catalogue, image entière (aucun texte coupé). */}
      <UniverseVideo universeId="ultraexecutive" fit="contain" />

      <CtaBanner
        title="Prêt à piloter la transformation ?"
        description="Choisissez votre programme et déposez votre demande d'admission — notre équipe vous recontacte rapidement."
        primary={{ label: "Demander une admission", href: "/inscription-bootcamp?u=ultraexecutive" }}
      />
    </>
  );
}
