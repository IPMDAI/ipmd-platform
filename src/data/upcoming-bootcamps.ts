/**
 * Prochains bootcamps — sessions à DATES FIXES (places limitées), par univers.
 * Quand une session est terminée, on la remplace par une nouvelle, ou on
 * repousse la date si le nombre minimum de participants n'est pas atteint.
 *
 * 👉 Pour gérer l'agenda : modifier les tableaux ci-dessous (dates, places, frais, créneaux).
 *    Image optionnelle : déposer dans public/prochains/ et mettre le chemin.
 */
import type { IconName } from "@/components/ultraboost/LineIcon";
import { isRegistrationOpen, type ContentStatus } from "./content-status";
import { BOOTCAMPS_2027 } from "./bootcamps-2027";

export type UpcomingBootcamp = {
  id: string;
  /**
   * Adresse publique PERMANENTE de la formation (/ultraboost/formations/<slug>).
   * À figer dès la publication : elle ne dépend ni des dates ni des tarifs.
   * Si absente, elle est générée automatiquement à partir du titre et du format.
   */
  slug?: string;
  /** Anciennes adresses : elles restent valides (redirection vers l'adresse actuelle). */
  previousSlugs?: string[];
  /**
   * Statut (voir content-status.ts). « brouillon » = invisible du public ;
   * « prochainement » = visible, dates/tarifs non validés, inscriptions fermées ;
   * seul « inscriptions_ouvertes » (ou « publiee », ancien nom) autorise l'inscription. Défaut : ouvertes.
   */
  status?: ContentStatus | "publiee";
  title: string;
  /** Sous-titre éventuel (ex. session premium). */
  subtitle?: string;
  /** Lieu court affiché dans le badge (ex. « Premium à Abidjan »). */
  badge: string;
  description: string;
  /** Atouts mis en avant (ex. Dîner Black Tie, Hébergement inclus). */
  highlights?: string[];
  /** Public visé (optionnel). */
  audience?: string;
  date: string;
  /** Mois de l'agenda annuel où la session apparaît automatiquement (ex. « Janvier »). */
  agendaMonth?: string;
  /** Durée totale (ex. « 15 heures sur 5 jours »). */
  duration?: string;
  /** Volume horaire affiché dans son propre encadré (ex. « 15 h (en 5 jours) »). */
  volume?: string;
  places: string;
  location: string;
  price: string;
  slots: string[];
  /** Intitulé du bloc horaires (défaut : « Sessions disponibles (au choix) »). */
  slotsLabel?: string;
  slotsNote?: string;
  image?: string;
  /** Objectif général (affiché dans « Consulter le programme »). */
  generalObjective?: string;
  /** Objectifs spécifiques : « À l'issue du bootcamp, les participants seront capables de… ». */
  objectives?: string[];
  /** Approche pédagogique (ex. « 80 % de pratique et 20 % de théorie »). */
  pedagogy?: string;
  /** Modules du programme, dans l'ordre. */
  modules?: string[];
  /** Prérequis (affichés dans le programme). */
  prerequisites?: string;
  /** Débouchés professionnels, quand pertinents. */
  outcomes?: string;
  /** Variante visuelle (premium = doré, luxe = Silver Masters). */
  variant?: "premium" | "luxe";
  /** Format de bootcamp (id de BootcampFormat) quand l'univers classe ses sessions par format. */
  format?: string;
  /**
   * Certification délivrée, si elle diffère de celle du format (rare).
   * Par défaut, la certification est celle du format : voir getCertificate().
   */
  certificate?: string;
};

/**
 * Format de bootcamp (durée) : 2e colonne de la rubrique « Prochains Bootcamps ».
 * Chaque format est associé à un niveau de certification professionnelle.
 */
export type BootcampFormat = {
  id: string;
  /** Intitulé affiché en rouge (ex. « Bootcamp 30 h · 1 mois »). */
  label: string;
  short: string;
  /** Certification délivrée (ex. « Certificat professionnel »). */
  certificate: string;
  /** Icône monochrome du format (voir LineIcon). */
  icon: IconName;
};

/** Univers dont les sessions sont classées par format de durée. */
/** Les cinq catégories de Bootcamps et leur certification — communes aux quatre univers. */
const BOOTCAMP_FORMATS: BootcampFormat[] = [
  { id: "2-15h", label: "Bootcamp 2 à 15 heures", short: "2 à 15 h", certificate: "Microcertificat professionnel", icon: "zap" },
  { id: "30h-1mois", label: "Bootcamp 30 h · 1 mois", short: "30 h · 1 mois", certificate: "Certificat professionnel", icon: "file" },
  { id: "90h-3mois", label: "Bootcamp 90 h · 3 mois", short: "90 h · 3 mois", certificate: "Certificat professionnel métier (Reconversion)", icon: "refresh" },
  { id: "180h-6mois", label: "Bootcamp 180 h · 6 mois", short: "180 h · 6 mois", certificate: "Certificat de compétences professionnelles", icon: "layers" },
  // Formations à définir : la catégorie affiche « Prochainement ».
  { id: "280h-10mois", label: "Bootcamp 280 h · 10 mois", short: "280 h · 10 mois", certificate: "Certificat supérieur d'expertise professionnelle", icon: "award" },
];

/** Catégories sans session publiée : affichées « Prochainement » (aucune date ni programme inventé). */
const UPCOMING_GROUPS: Record<string, { label: string; formats: BootcampFormat[] }> = {
  ultraboost: { label: "Prochains Bootcamps 2027", formats: BOOTCAMP_FORMATS },
  ultrajobs: { label: "Prochains Bootcamps", formats: BOOTCAMP_FORMATS },
  ultraexecutive: { label: "Prochains Bootcamps", formats: BOOTCAMP_FORMATS },
  seniorshub: { label: "Prochains Bootcamps", formats: BOOTCAMP_FORMATS },
};

/**
 * Informations communes aux bootcamps UltraBoost (lieu, durée, pédagogie, créneaux, places).
 * Modifier ici pour les appliquer aux quatre sessions d'un coup.
 */
const ULTRABOOST_COMMON = {
  badge: "Bootcamp Premium à Abidjan",
  location: "IPMD – Abidjan",
  duration: "5 jours, du lundi au vendredi, soit 15 heures de formation par participant",
  volume: "15 h (en 5 jours)",
  pedagogy: "80 % de pratique et 20 % de théorie",
  places: "Limité à 15 participants par session",
  slotsLabel: "Horaires de formation (au choix)",
  slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
  slotsNote: "Choisissez la session qui vous convient.",
  variant: "premium",
  format: "2-15h",
} satisfies Partial<UpcomingBootcamp>;

/** Sessions à venir par univers (clé = id d'univers). */
export const UPCOMING_BY_UNIVERSE: Record<string, UpcomingBootcamp[]> = {
  ultraboost: [
    {
      ...ULTRABOOST_COMMON,
      id: "ia-quotidien-janv-2027",
      slug: "intelligence-artificielle-au-quotidien",
      image: "/carousel-ia/1.png",
      title: "L'intelligence artificielle au quotidien",
      description:
        "Un Bootcamp intensif, à 80 % pratique, pour apprendre à utiliser efficacement les outils digitaux et d'intelligence artificielle dans vos activités professionnelles et personnelles. Gagnez du temps, automatisez vos tâches, développez votre créativité et améliorez vos performances au quotidien.",
      generalObjective:
        "Acquérir les connaissances et les compétences pratiques nécessaires à l'utilisation efficace des outils digitaux et d'intelligence artificielle dans les activités professionnelles et personnelles, afin d'améliorer sa productivité, son autonomie et ses performances au quotidien.",
      objectives: [
        "Comprendre les écosystèmes du digital et de l'intelligence artificielle.",
        "Identifier et maîtriser les outils digitaux et d'intelligence artificielle essentiels.",
        "Intégrer l'intelligence artificielle dans leurs activités personnelles et professionnelles.",
        "Optimiser leur organisation, leur créativité et leur productivité.",
        "Automatiser les tâches répétitives et chronophages.",
        "Utiliser l'intelligence artificielle de manière responsable et sécurisée.",
      ],
      modules: [
        "Écosystème digital",
        "Outils digitaux essentiels",
        "Écosystème de l'intelligence artificielle",
        "Outils d'intelligence artificielle appliqués aux activités personnelles",
        "Outils d'intelligence artificielle appliqués aux activités professionnelles",
        "Automatisation des tâches",
        "Sécurité, confidentialité et usage responsable de l'intelligence artificielle",
      ],
      date: "Du lundi 18 au vendredi 22 janvier 2027",
      agendaMonth: "Janvier",
      price: "150 000 FCFA",
    },
    {
      ...ULTRABOOST_COMMON,
      id: "vente-ligne-janv-2027",
      slug: "vente-en-ligne-automatisation",
      image: "/carousel-ia/2.png",
      title: "Vente en ligne & Automatisation",
      description:
        "Un Bootcamp intensif pour maîtriser les outils de vente en ligne, développer sa clientèle, convertir ses prospects en clients et automatiser ses activités commerciales grâce aux outils digitaux et à l'intelligence artificielle.",
      generalObjective:
        "Acquérir les compétences pratiques nécessaires pour développer, gérer et optimiser ses activités commerciales en ligne grâce aux outils digitaux, à l'intelligence artificielle et à l'automatisation.",
      objectives: [
        "Comprendre l'écosystème du commerce digital.",
        "Maîtriser les outils essentiels de vente en ligne.",
        "Développer sa visibilité et attirer des prospects qualifiés.",
        "Convertir les prospects en clients.",
        "Automatiser ses tâches commerciales.",
        "Mesurer et optimiser ses performances commerciales.",
      ],
      modules: [
        "Écosystème du commerce digital",
        "Outils et plateformes de vente en ligne",
        "Marketing digital et acquisition de clients",
        "Intelligence artificielle appliquée à la vente",
        "Prospection, conversion et fidélisation des clients",
        "Automatisation des activités commerciales",
        "Analyse et optimisation des performances commerciales",
      ],
      date: "Du lundi 25 au vendredi 29 janvier 2027",
      agendaMonth: "Janvier",
      price: "150 000 FCFA",
    },
    {
      ...ULTRABOOST_COMMON,
      id: "administration-digitale-fevr-2027",
      slug: "secretariat-administration-digitale-ia",
      image: "/carousel-ia/3.png",
      title: "Secrétariat & Administration digitale avec l'IA",
      description:
        "Un Bootcamp intensif pour moderniser ses pratiques administratives, maîtriser les outils digitaux professionnels, intégrer l'intelligence artificielle et automatiser les tâches administratives afin d'améliorer son efficacité professionnelle.",
      generalObjective:
        "Acquérir les compétences pratiques nécessaires à la digitalisation, à l'optimisation et à l'automatisation des activités administratives et professionnelles.",
      objectives: [
        "Comprendre les enjeux de l'administration digitale.",
        "Maîtriser les outils digitaux de gestion administrative.",
        "Optimiser la gestion des documents et des informations.",
        "Intégrer l'intelligence artificielle dans les processus administratifs.",
        "Automatiser les tâches administratives répétitives.",
        "Sécuriser les données et les documents professionnels.",
      ],
      modules: [
        "Écosystème de l'administration digitale",
        "Outils digitaux de gestion administrative",
        "Gestion électronique des documents et des données",
        "Outils de communication, de collaboration et d'organisation",
        "Intelligence artificielle appliquée à l'administration",
        "Automatisation des processus administratifs",
        "Sécurité, confidentialité et gouvernance des données",
      ],
      date: "Du lundi 1er au vendredi 5 février 2027",
      agendaMonth: "Février",
      price: "150 000 FCFA",
    },
    {
      ...ULTRABOOST_COMMON,
      id: "ecosysteme-digital-ebusiness-fevr-2027",
      slug: "ecosysteme-digital-ia-e-business",
      image: "/IPMD_Executive.png",
      title: "Écosystème digital, IA & E-Business",
      description:
        "Un Bootcamp intensif destiné aux professionnels, entrepreneurs et dirigeants souhaitant maîtriser les écosystèmes du digital et de l'intelligence artificielle, identifier de nouvelles opportunités économiques et accélérer le développement de leurs activités.",
      generalObjective:
        "Acquérir les compétences stratégiques et pratiques nécessaires pour exploiter les technologies digitales, l'intelligence artificielle et les modèles économiques numériques afin de renforcer la compétitivité et la croissance de ses activités.",
      objectives: [
        "Comprendre les écosystèmes du digital et de l'intelligence artificielle.",
        "Identifier les opportunités économiques liées au numérique.",
        "Maîtriser les outils digitaux et d'intelligence artificielle essentiels.",
        "Comprendre les modèles économiques du E-Business.",
        "Élaborer une stratégie de transformation digitale.",
        "Optimiser la performance et la compétitivité de ses activités.",
      ],
      modules: [
        "Écosystème digital et technologies émergentes",
        "Écosystème de l'intelligence artificielle",
        "Outils digitaux et d'intelligence artificielle pour les entreprises",
        "E-Business et modèles économiques numériques",
        "Stratégie et transformation digitale",
        "Automatisation et performance des entreprises",
        "Gouvernance digitale, innovation et compétitivité",
      ],
      date: "Du lundi 8 au vendredi 12 février 2027",
      agendaMonth: "Février",
      // ⚠️ Tarif conservé provisoirement, en attente de validation.
      price: "385 000 FCFA",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — UltraJobs.
  ultrajobs: [
    {
      id: "uj-community-juil-2026",
      slug: "community-management-creation-de-contenu-ia",
      image: "/carousel-ia/1.png",
      title: "Community Management & Création de contenu IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour animer les réseaux sociaux, créer du contenu engageant et gagner du temps avec l'IA — prêt pour l'emploi ou le freelance.",
      date: "7 au 10 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "uj-design-juil-2026",
      slug: "design-graphique-canva-ia",
      image: "/carousel-ia/2.png",
      title: "Design graphique & Canva IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour créer des visuels et une identité professionnels avec Canva, Photoshop et l'IA — et décrocher vos premiers clients.",
      date: "14 au 17 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "uj-web-juil-2026",
      slug: "developpement-web-express-avec-l-ia",
      image: "/carousel-ia/3.png",
      title: "Développement web express avec l'IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour construire des sites web modernes, assisté par l'IA — bases solides pour devenir développeur ou freelance.",
      date: "21 au 24 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "uj-marketing-juil-2026",
      slug: "marketing-digital-publicite-en-ligne",
      image: "/IPMD_Campus%20Marketing.png",
      title: "Marketing digital & Publicité en ligne",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour lancer des campagnes Meta & Google rentables, attirer une audience qualifiée et générer des ventes avec l'IA.",
      date: "28 au 31 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — SeniorsHub.
  seniorshub: [
    {
      id: "sh-ia-quotidien-juil-2026",
      slug: "maitriser-l-ia-les-outils-numeriques-au-quotidien",
      image: "/galerie-seniorshub/SeniorsHub.jpg",
      title: "Maîtriser l'IA & les outils numériques au quotidien",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pensé pour les seniors et professionnels expérimentés : utiliser l'IA, le smartphone et les outils numériques en toute confiance.",
      date: "7 au 9 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 9 h – 12 h", "Session de l'après-midi : 14 h – 17 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "sh-whatsapp-juil-2026",
      slug: "whatsapp-business-communication-digitale",
      image: "/galerie-seniorshub/SeniorsHub0.jpg",
      title: "WhatsApp Business & communication digitale",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour communiquer, vendre et gérer son activité avec WhatsApp Business et les réseaux sociaux, à votre rythme.",
      date: "14 au 16 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 9 h – 12 h", "Session de l'après-midi : 14 h – 17 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "sh-bureautique-juil-2026",
      slug: "bureautique-securite-numerique-demarches-en-ligne",
      image: "/galerie-seniorshub/SeniorsHub1.jpg",
      title: "Bureautique, sécurité numérique & démarches en ligne",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour maîtriser la bureautique, sécuriser ses comptes et réaliser ses démarches administratives en ligne sereinement.",
      date: "21 au 23 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 9 h – 12 h", "Session de l'après-midi : 14 h – 17 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "sh-reseaux-juil-2026",
      slug: "reseaux-sociaux-rester-connecte-avec-ses-proches",
      image: "/galerie-seniorshub/SeniorsHub2.png",
      title: "Réseaux sociaux & rester connecté avec ses proches",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour utiliser Facebook, WhatsApp, les photos et les appels vidéo afin de rester en lien avec sa famille en toute confiance.",
      date: "28 au 30 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Session du matin : 9 h – 12 h", "Session de l'après-midi : 14 h – 17 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — UltraExecutive.
  ultraexecutive: [
    {
      id: "ux-ia-strategie-aout-2026",
      slug: "ia-strategie-pour-dirigeants",
      image: "/IPMD_Executive.png",
      title: "IA & Stratégie pour Dirigeants",
      subtitle: "Bootcamp Executive · Décision · Gouvernance IA",
      badge: "Bootcamp Executive à Abidjan",
      description:
        "Programme intensif pour comprendre les enjeux de l'IA, en faire un levier stratégique et piloter sa mise en œuvre au plus haut niveau de l'organisation.",
      audience: "Réservé aux dirigeants, cadres supérieurs et décideurs.",
      date: "4 au 6 août 2026",
      places: "Limité à 12 participants",
      location: "UltraExecutive à Abidjan",
      price: "585 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "ux-transformation-aout-2026",
      slug: "transformation-digitale-gouvernance-ia",
      image: "/UltraExecutive.png",
      title: "Transformation Digitale & Gouvernance IA",
      subtitle: "Bootcamp Executive · Pilotage du changement",
      badge: "Bootcamp Executive à Abidjan",
      description:
        "Conduire la transformation digitale de son organisation : feuille de route, gouvernance des données et de l'IA, conduite du changement et création de valeur.",
      audience: "Réservé aux dirigeants, cadres supérieurs et décideurs.",
      date: "11 au 13 août 2026",
      places: "Limité à 12 participants",
      location: "UltraExecutive à Abidjan",
      price: "585 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
    {
      id: "ux-masterclass-bassam-aout-2026",
      slug: "executive-masterclass-ia-croissance",
      image: "/UltraBoost.png",
      title: "Executive Masterclass — IA & Croissance",
      subtitle: "Bootcamp Executive · Immersion résidentielle",
      badge: "Bootcamp Executive à Grand-Bassam",
      description:
        "Masterclass immersive pour dirigeants : stratégies d'IA, leadership augmenté et accélération de la croissance, dans un cadre d'exception propice au réseautage de haut niveau.",
      highlights: ["2 jours résidentiels", "Dîner Black Tie", "Hébergement inclus"],
      audience: "Réservé aux dirigeants, entrepreneurs et décideurs.",
      date: "29 & 30 août 2026",
      places: "Limité à 25 participants",
      location: "Comoé Lodge — Grand-Bassam",
      price: "850 000 FCFA",
      slots: ["Session du matin : 7 h 30 – 12 h 30", "Session de l'après-midi : 14 h – 17 h"],
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "luxe",
    },
    {
      id: "ux-gouvernance-numerique-aout-2026",
      slug: "gouvernance-numerique-pour-dirigeants",
      image: "/carousel-ia/3.png",
      title: "Gouvernance Numérique pour Dirigeants",
      subtitle: "Bootcamp Executive · Données, sécurité & conformité",
      badge: "Bootcamp Executive à Abidjan",
      description:
        "Programme pour cadrer et piloter la gouvernance numérique : gouvernance des données, sécurité, éthique et conformité, afin de protéger et valoriser l'organisation.",
      audience: "Réservé aux dirigeants, cadres supérieurs et décideurs.",
      date: "18 au 20 août 2026",
      places: "Limité à 12 participants",
      location: "UltraExecutive à Abidjan",
      price: "585 000 FCFA",
      slots: ["Session du matin : 8 h – 11 h", "Session du soir : 18 h – 21 h"],
      slotsNote: "Choisissez la session qui vous convient.",
      slotsLabel: "Horaires de formation (au choix)",
      format: "2-15h",
      variant: "premium",
    },
  ],
};

/** Nouveaux Bootcamps 2027 (statut « prochainement » tant que dates et tarifs ne sont pas validés). */
for (const [u, list] of Object.entries(BOOTCAMPS_2027)) {
  UPCOMING_BY_UNIVERSE[u] = [...(UPCOMING_BY_UNIVERSE[u] ?? []), ...list];
}

/** Statut normalisé d'une formation (« publiee » ou absent = inscriptions ouvertes). */
export function bootcampStatus(b: UpcomingBootcamp): ContentStatus {
  return !b.status || b.status === "publiee" ? "inscriptions_ouvertes" : b.status;
}

/** Les inscriptions à cette formation sont-elles ouvertes ? */
export function isBootcampOpen(b: UpcomingBootcamp): boolean {
  return isRegistrationOpen(bootcampStatus(b));
}

/** Libellé court de la catégorie d'une session (ex. « 2 à 15 h »). */
export function bootcampFormatShort(universeId: string, b: UpcomingBootcamp): string | undefined {
  return UPCOMING_GROUPS[universeId]?.formats.find((f) => f.id === b.format)?.short;
}

/** Certification d'une session : la sienne si précisée, sinon celle de son format. */
export function getCertificate(universeId: string, b: UpcomingBootcamp): string | undefined {
  if (b.certificate) return b.certificate;
  return UPCOMING_GROUPS[universeId]?.formats.find((f) => f.id === b.format)?.certificate;
}

/** Classement par format de l'univers (undefined si l'univers n'en a pas). */
export function getUpcomingGroups(universeId: string) {
  return UPCOMING_GROUPS[universeId];
}

/** Renvoie les sessions PUBLIÉES d'un univers (les brouillons ne sortent jamais d'ici). */
export function getUpcoming(universeId: string): UpcomingBootcamp[] {
  return (UPCOMING_BY_UNIVERSE[universeId] ?? []).filter((b) => b.status !== "brouillon");
}

/* ------------------------------------------------------------------ */
/* Pages individuelles des formations (URL publique permanente)        */
/* ------------------------------------------------------------------ */

/**
 * Univers au design « UltraBoost » (cartes claires, photo, icônes au trait, Partager)
 * dont chaque formation publiée a sa propre page : /<univers>/formations/<slug>.
 */
export const UNIVERSES_WITH_PAGES = ["ultraboost", "ultrajobs", "ultraexecutive", "seniorshub"] as const;

/** L'univers a-t-il le design moderne et des pages de formation ? */
export function hasFormationPages(universeId: string): boolean {
  return (UNIVERSES_WITH_PAGES as readonly string[]).includes(universeId);
}

/** « Écosystème digital, IA & E-Business » → « ecosysteme-digital-ia-e-business ». */
export function slugify(v: string): string {
  return v
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // retire les accents
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Adresse (slug) d'une formation : la sienne si figée, sinon générée (titre + format). */
export function bootcampSlug(b: UpcomingBootcamp): string {
  return b.slug ?? slugify(b.format ? `${b.title} ${b.format}` : b.title);
}

/** Chemin public de la page d'une formation (ex. /ultraboost/formations/vente-en-ligne-automatisation). */
export function bootcampPath(universeId: string, b: UpcomingBootcamp): string {
  return `/${universeId}/formations/${bootcampSlug(b)}`;
}

/**
 * Retrouve une formation PUBLIÉE par son adresse. `redirect` = adresse ancienne
 * (previousSlugs) : la page renvoie alors vers l'adresse actuelle.
 */
export function getUpcomingBySlug(
  universeId: string,
  slug: string,
): { bootcamp: UpcomingBootcamp; redirect: boolean } | undefined {
  const list = getUpcoming(universeId);
  const current = list.find((b) => bootcampSlug(b) === slug);
  if (current) return { bootcamp: current, redirect: false };
  const old = list.find((b) => b.previousSlugs?.includes(slug));
  return old ? { bootcamp: old, redirect: true } : undefined;
}

/** Toutes les adresses à générer (actuelles + anciennes) d'un univers. */
export function allBootcampSlugs(universeId: string): string[] {
  return getUpcoming(universeId).flatMap((b) => [bootcampSlug(b), ...(b.previousSlugs ?? [])]);
}

/** Garde-fou : deux formations ne peuvent pas partager une adresse (le build échoue). */
for (const u of UNIVERSES_WITH_PAGES) {
  const seen = new Set<string>();
  for (const s of (UPCOMING_BY_UNIVERSE[u] ?? []).flatMap((b) => [bootcampSlug(b), ...(b.previousSlugs ?? [])])) {
    if (seen.has(s)) throw new Error(`Adresse de formation en double (${u}) : ${s}`);
    seen.add(s);
  }
}

/**
 * Retrouve une session OUVERTE aux inscriptions par son id (undefined si absente
 * ou fermée : prochainement, complet, terminé, annulé). Utilisé par le formulaire
 * et par l'action serveur : une formation fermée ne peut jamais être soumise.
 */
export function getUpcomingById(universeId: string, id: string): UpcomingBootcamp | undefined {
  return getUpcoming(universeId).find((b) => b.id === id && isBootcampOpen(b));
}

/** Formations ouvertes aux inscriptions d'un univers (liste du formulaire). */
export function getOpenUpcoming(universeId: string): UpcomingBootcamp[] {
  return getUpcoming(universeId).filter(isBootcampOpen);
}

/** Titre de partage normalisé (page, aperçu, message) : « Bootcamp : <intitulé> ». */
export const shareTitle = (title: string) => `Bootcamp : ${title}`;
