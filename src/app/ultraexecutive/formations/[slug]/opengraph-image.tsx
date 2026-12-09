import { allBootcampSlugs } from "@/data/upcoming-bootcamps";
import { renderFormationOg } from "@/components/ultraboost/formation-og";

/** Aperçu de partage d'une formation UltraExecutive (modèle commun). */
const U = "ultraexecutive";

export const alt = "Bootcamp — aperçu de la formation (IPMD)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return allBootcampSlugs(U).map((slug) => ({ slug }));
}

export default function OgImage(props: { params: Promise<{ slug: string }> }) {
  return renderFormationOg(U, props);
}
