import { renderUniverseOg } from "@/components/ultraboost/formation-og";

/** Aperçu de partage de la page univers UltraExecutive (affiche générée à partir des formations publiées). */
export const alt = "UltraExecutive — Bootcamps certifiants IPMD";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default function OgImage() {
  return renderUniverseOg("ultraexecutive");
}
