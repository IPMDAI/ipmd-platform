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
  /** Image représentative du public cible, pour l'aperçu de partage de la page univers. */
  ogImage: string;
  /** Courte phrase de vocation (reprise des textes du site), affichée sur cet aperçu. */
  ogPitch: string;
}

const BRANDS: Record<string, UniverseBrand> = {
  ultraboost: {
    logo: "/images/ultraboost/logo-ultraboost.svg",
    nameColor: "#000066",
    tagline: "Executive Bootcamps",
    ogImage: "/images/ultraboost/og-public.jpg",
    ogPitch: "Accélérer la montée en compétence des professionnels dans le digital, l'IA, le business et la performance.",
  },
  ultrajobs: {
    logo: "/images/ultrajobs/logo-ultrajobs.png",
    nameColor: "#111111",
    tagline: "Bootcamps métiers",
    ogImage: "/images/ultrajobs/og-public.jpg",
    ogPitch: "Des bootcamps 100 % pratiques pour les 18-30 ans : maîtriser le digital et l'IA pour l'emploi, le freelance ou un projet.",
  },
  ultraexecutive: {
    logo: "/images/ultraexecutive/logo-ultraexecutive.png",
    nameColor: "#111111",
    tagline: "Bootcamps dirigeants",
    ogImage: "/images/ultraexecutive/og-public.jpg",
    ogPitch: "Des bootcamps premium pour les dirigeants et décideurs : transformation digitale, IA, stratégie, leadership et gouvernance.",
  },
  seniorshub: {
    logo: "/images/seniorshub/logo-seniorshub.png",
    nameColor: "#023366",
    tagline: "Bootcamps seniors & experts",
    ogImage: "/images/seniorshub/og-public.jpg",
    ogPitch: "Apprendre le digital et l'IA pour valoriser, transmettre et monétiser son expertise.",
  },
};

export function getUniverseBrand(universeId: string): UniverseBrand | undefined {
  return BRANDS[universeId];
}
