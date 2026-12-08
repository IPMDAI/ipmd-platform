import {
  FormationPage,
  formationMetadata,
  formationStaticParams,
  type FormationParams,
} from "@/components/ultraboost/FormationPage";

/** Page publique d'une formation SeniorsHub : /seniorshub/formations/<slug> (modèle commun). */
const U = "seniorshub";

// Seules les adresses générées existent : brouillon ou adresse inconnue = 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return formationStaticParams(U);
}

export function generateMetadata(props: FormationParams) {
  return formationMetadata(U, props);
}

export default function Page({ params }: FormationParams) {
  return <FormationPage U={U} params={params} />;
}
