/**
 * Prochains bootcamps — sessions à DATES FIXES (places limitées), par univers.
 * Quand une session est terminée, on la remplace par une nouvelle, ou on
 * repousse la date si le nombre minimum de participants n'est pas atteint.
 *
 * 👉 Pour gérer l'agenda : modifier les tableaux ci-dessous (dates, places, frais, créneaux).
 *    Image optionnelle : déposer dans public/prochains/ et mettre le chemin.
 */
export type UpcomingBootcamp = {
  id: string;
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
  /** Durée totale (ex. « 15 heures sur 5 jours »). */
  duration?: string;
  places: string;
  location: string;
  price: string;
  slots: string[];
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
  /** Variante visuelle (premium = doré, luxe = Silver Masters). */
  variant?: "premium" | "luxe";
};

/** Sessions à venir par univers (clé = id d'univers). */
export const UPCOMING_BY_UNIVERSE: Record<string, UpcomingBootcamp[]> = {
  ultraboost: [
    {
      id: "ia-quotidien-janv-2027",
      image: "/carousel-ia/1.png",
      title: "L'intelligence artificielle au quotidien",
      badge: "Bootcamp Premium à Abidjan",
      description:
        "Un Bootcamp intensif, à 80 % pratique, pour apprendre à utiliser efficacement les outils digitaux et d'intelligence artificielle dans vos activités professionnelles et personnelles. Gagnez du temps, automatisez vos tâches, développez votre créativité et améliorez vos performances au quotidien.",
      duration: "5 jours, soit 15 heures de formation par participant",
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
      pedagogy: "80 % de pratique et 20 % de théorie",
      modules: [
        "Écosystème digital",
        "Outils digitaux essentiels",
        "Écosystème de l'intelligence artificielle",
        "Outils d'intelligence artificielle appliqués aux activités personnelles",
        "Outils d'intelligence artificielle appliqués aux activités professionnelles",
        "Automatisation des tâches",
        "Sécurité, confidentialité et usage responsable de l'intelligence artificielle",
      ],
      date: "18 au 22 janvier 2027",
      places: "Limité à 15 participants",
      location: "UltraBoost à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "vente-ligne-juin-2026",
      image: "/carousel-ia/2.png",
      title: "Vente en Ligne & Automatisation",
      badge: "Bootcamp Premium à Abidjan",
      description:
        "Bootcamp 80 % pratique pour vendre en ligne, convertir des prospects en clients, attirer une audience qualifiée sur les réseaux sociaux et automatiser vos tâches commerciales afin d'augmenter vos revenus.",
      date: "16 au 19 juin 2026",
      places: "Limité à 15 participants",
      location: "UltraBoost à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "administration-digitale-juin-2026",
      image: "/carousel-ia/3.png",
      title: "Administration Digitale, IA & Automatisation Professionnelle",
      badge: "Bootcamp Premium à Abidjan",
      description:
        "Bootcamp 80 % pratique pour utiliser les outils digitaux modernes, l'IA et les solutions d'automatisation : améliorer la productivité, optimiser les tâches administratives et renforcer vos compétences professionnelles.",
      date: "23 au 26 juin 2026",
      places: "Limité à 15 participants",
      location: "UltraBoost à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "silver-masters-juin-2026",
      image: "/IPMD_Executive.png",
      title: "Silver Masters",
      subtitle: "Bootcamp Écosystème Digital · IA · E-Business",
      badge: "Bootcamp Premium à Grand-Bassam",
      description:
        "Bootcamp immersif qui accompagne professionnels et décideurs dans l'usage des outils digitaux modernes, de l'IA et des stratégies E-Business pour optimiser leurs activités et accélérer leur croissance.",
      highlights: ["2 jours pratiques", "Dîner Black Tie", "Hébergement inclus"],
      audience: "Réservé aux professionnels, dirigeants et entrepreneurs.",
      date: "26 & 27 juin 2026",
      places: "Limité à 30 participants",
      location: "Comoé Lodge — Grand-Bassam",
      price: "385 000 FCFA",
      slots: ["Créneau Matin · 7h30 – 12h30", "Créneau Après-midi · 14h – 17h"],
      variant: "luxe",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — UltraJobs.
  ultrajobs: [
    {
      id: "uj-community-juil-2026",
      image: "/carousel-ia/1.png",
      title: "Community Management & Création de contenu IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour animer les réseaux sociaux, créer du contenu engageant et gagner du temps avec l'IA — prêt pour l'emploi ou le freelance.",
      date: "7 au 10 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "uj-design-juil-2026",
      image: "/carousel-ia/2.png",
      title: "Design graphique & Canva IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour créer des visuels et une identité professionnels avec Canva, Photoshop et l'IA — et décrocher vos premiers clients.",
      date: "14 au 17 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "uj-web-juil-2026",
      image: "/carousel-ia/3.png",
      title: "Développement web express avec l'IA",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour construire des sites web modernes, assisté par l'IA — bases solides pour devenir développeur ou freelance.",
      date: "21 au 24 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "uj-marketing-juil-2026",
      image: "/IPMD_Campus%20Marketing.png",
      title: "Marketing digital & Publicité en ligne",
      badge: "Session UltraJobs à Abidjan",
      description:
        "Bootcamp 80 % pratique pour lancer des campagnes Meta & Google rentables, attirer une audience qualifiée et générer des ventes avec l'IA.",
      date: "28 au 31 juillet 2026",
      places: "Limité à 20 participants",
      location: "UltraJobs à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — SeniorsHub.
  seniorshub: [
    {
      id: "sh-ia-quotidien-juil-2026",
      image: "/galerie-seniorshub/SeniorsHub.jpg",
      title: "Maîtriser l'IA & les outils numériques au quotidien",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pensé pour les seniors et professionnels expérimentés : utiliser l'IA, le smartphone et les outils numériques en toute confiance.",
      date: "7 au 9 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 9h – 12h", "Créneau Après-midi · 14h – 17h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "sh-whatsapp-juil-2026",
      image: "/galerie-seniorshub/SeniorsHub0.jpg",
      title: "WhatsApp Business & communication digitale",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour communiquer, vendre et gérer son activité avec WhatsApp Business et les réseaux sociaux, à votre rythme.",
      date: "14 au 16 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 9h – 12h", "Créneau Après-midi · 14h – 17h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "sh-bureautique-juil-2026",
      image: "/galerie-seniorshub/SeniorsHub1.jpg",
      title: "Bureautique, sécurité numérique & démarches en ligne",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour maîtriser la bureautique, sécuriser ses comptes et réaliser ses démarches administratives en ligne sereinement.",
      date: "21 au 23 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 9h – 12h", "Créneau Après-midi · 14h – 17h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "sh-reseaux-juil-2026",
      image: "/galerie-seniorshub/SeniorsHub2.png",
      title: "Réseaux sociaux & rester connecté avec ses proches",
      badge: "Session SeniorsHub à Abidjan",
      description:
        "Bootcamp 80 % pratique pour utiliser Facebook, WhatsApp, les photos et les appels vidéo afin de rester en lien avec sa famille en toute confiance.",
      date: "28 au 30 juillet 2026",
      places: "Limité à 15 participants",
      location: "SeniorsHub à Abidjan",
      price: "150 000 FCFA",
      slots: ["Créneau Matin · 9h – 12h", "Créneau Après-midi · 14h – 17h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
  ],

  // ⚠️ Échantillons à ajuster (dates, places, frais réels) — UltraExecutive.
  ultraexecutive: [
    {
      id: "ux-ia-strategie-aout-2026",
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
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "ux-transformation-aout-2026",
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
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
    {
      id: "ux-masterclass-bassam-aout-2026",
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
      slots: ["Créneau Matin · 7h30 – 12h30", "Créneau Après-midi · 14h – 17h"],
      variant: "luxe",
    },
    {
      id: "ux-gouvernance-numerique-aout-2026",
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
      slots: ["Créneau Matin · 8h – 11h", "Créneau Soir · 18h – 21h"],
      slotsNote: "Chaque participant choisit le créneau qui lui convient.",
      variant: "premium",
    },
  ],
};

/** Renvoie les sessions à venir d'un univers (vide si aucune). */
export function getUpcoming(universeId: string): UpcomingBootcamp[] {
  return UPCOMING_BY_UNIVERSE[universeId] ?? [];
}

/** Retrouve une session par son id dans un univers (undefined si absente). */
export function getUpcomingById(universeId: string, id: string): UpcomingBootcamp | undefined {
  return getUpcoming(universeId).find((b) => b.id === id);
}
