/**
 * Identité visuelle des univers qui ont un logo officiel : utilisée par
 * l'en-tête blanc de la page univers, l'en-tête des pages formation et
 * l'aperçu de partage. Les logos sont repris tels quels (non modifiés).
 */
export interface UniverseBrand {
  /** Chemin du logo dans public/. */
  logo: string;
  /** Couleur du nom de l'univers. */
  nameColor: string;
  /** Sous-titre court, affiché avant « · IPMD ». */
  tagline: string;
  /** Image (sans texte coupé) de l'aperçu de partage de la page univers. */
  ogImage: string;
}

const BRANDS: Record<string, UniverseBrand> = {
  ultraboost: {
    logo: "/images/ultraboost/logo-ultraboost.svg",
    nameColor: "#000066",
    tagline: "Executive Bootcamps",
    ogImage: "/carousel-ia/2.png",
  },
  ultrajobs: {
    logo: "/images/ultrajobs/logo-ultrajobs.png",
    nameColor: "#111111",
    tagline: "Bootcamps métiers",
    ogImage: "/IPMD_Campus%20Marketing.png",
  },
  ultraexecutive: {
    logo: "/images/ultraexecutive/logo-ultraexecutive.png",
    nameColor: "#111111",
    tagline: "Bootcamps dirigeants",
    ogImage: "/UltraExecutive.png",
  },
  seniorshub: {
    logo: "/images/seniorshub/logo-seniorshub.png",
    nameColor: "#023366",
    tagline: "Bootcamps seniors & experts",
    ogImage: "/galerie-seniorshub/SeniorsHub.jpg",
  },
};

export function getUniverseBrand(universeId: string): UniverseBrand | undefined {
  return BRANDS[universeId];
}
