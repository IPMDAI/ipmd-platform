/**
 * Agenda annuel — temps forts mensuels (gratuit & payant) par univers.
 * Chaque mois : un badge période, des événements, une fréquence et un horaire.
 *
 * 👉 Pour gérer l'agenda : modifier les tableaux ci-dessous.
 */
import { getUpcomingById } from "@/data/upcoming-bootcamps";
export type AgendaMonth = {
  month: string;
  /** Badge période, ex. « 10 au 20 ». */
  badge: string;
  /** Événements du mois (1 à 3 lignes). */
  events: string[];
  frequency: string;
  time: string;
};

export type Agenda = {
  eyebrow: string;
  title: string;
  intro: string;
  months: AgendaMonth[];
};

const FREQ = "Tous les mercredis du mois (entre le 10 et le 20)";
const TIME = "18h à 20h";
const BADGE = "10 au 20";

/** Ligne d'agenda d'un bootcamp, tirée de sa fiche (titre et dates toujours synchronisés). */
function bootcampEvent(universeId: string, id: string): string[] {
  const b = getUpcomingById(universeId, id);
  return b ? [`Bootcamp — ${b.title} (du ${b.date})`] : [];
}

// SeniorsHub — en journée
const FREQ_SH = "Tous les jeudis du mois (entre le 10 et le 20)";
const TIME_SH = "14h à 16h";

// UltraExecutive — en soirée
const FREQ_EX = "Un rendez-vous par mois (entre le 10 et le 20)";
const TIME_EX = "18h à 21h";

// Diplômes (Campus / Pro / Executive)
const BADGE_EVT = "À venir";
const FREQ_CAMPUS = "Selon le calendrier académique";
const TIME_CAMPUS = "Horaires variables";
const FREQ_PRO = "Un rendez-vous par mois";
const TIME_PRO = "18h à 20h";
const FREQ_GOUV = "Un rendez-vous par mois";
const TIME_GOUV = "18h à 21h";

// Entreprise / Organisation (B2B)
const FREQ_ENT = "Un rendez-vous par mois";
const TIME_ENT = "Sur invitation · en ligne ou présentiel";

export const AGENDA_BY_UNIVERSE: Record<string, Agenda> = {
  ultrajobs: {
    eyebrow: "Agenda annuel",
    title: "UltraJobs — gratuit & payant",
    intro:
      "Chaque mois, deux temps forts entre le 10 et le 20, avec une récurrence hebdomadaire sur les mercredis. Horaires indicatifs : 18h – 20h (sous réserve de confirmation).",
    months: [
      { month: "Janvier", badge: BADGE, frequency: FREQ, time: TIME, events: ["Journée portes ouvertes — activités UltraJobs & partenaires", "Apéro Sip & Meet — transformation digitale & stratégie IA"] },
      { month: "Février", badge: BADGE, frequency: FREQ, time: TIME, events: ["Rencontres d'échange — business digital & IA", "Networking — entrepreneuriat"] },
      { month: "Mars", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — innovations digitales & IA", "Apéro Sip & Meet — droit numérique"] },
      { month: "Avril", badge: BADGE, frequency: FREQ, time: TIME, events: ["Hackathon — projets d'innovation", "Rencontres d'échange — nouvelles technologies"] },
      { month: "Mai", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — stratégie, IA & vente", "Afterwork — dîner d'affaires"] },
      { month: "Juin", badge: BADGE, frequency: FREQ, time: TIME, events: ["Networking — entrepreneuriat", "Rencontres d'échange — business digital"] },
      { month: "Juillet", badge: BADGE, frequency: FREQ, time: TIME, events: ["Hackathon — innovation & projets tech", "Apéro Sip & Meet — freelancing & IA"] },
      { month: "Août", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — digital & IA", "Networking — entrepreneuriat"] },
      { month: "Septembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Journée portes ouvertes — rentrée UltraJobs", "Rencontres d'échange — emploi & freelance"] },
      { month: "Octobre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — personal branding & IA", "Afterwork — dîner d'affaires"] },
      { month: "Novembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Hackathon — projets d'innovation", "Networking — entrepreneuriat"] },
      { month: "Décembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — bilan & tendances IA", "Apéro Sip & Meet — networking de fin d'année"] },
    ],
  },

  ultraboost: {
    eyebrow: "Agenda annuel",
    title: "UltraBoost — temps forts professionnels",
    intro:
      "Chaque mois, des rendez-vous pour les professionnels : masterclass, networking et veille. Horaires indicatifs : 18h – 20h (sous réserve de confirmation).",
    months: [
      { month: "Janvier", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — IA & productivité au travail", "Networking pro — leaders & experts", ...bootcampEvent("ultraboost", "ia-quotidien-janv-2027")] },
      { month: "Février", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — data & prise de décision", "Rencontres d'échange — métiers du digital"] },
      { month: "Mars", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — automatisation & no-code", "Afterwork pro — dîner networking"] },
      { month: "Avril", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — marketing & IA", "Veille — outils & innovations"] },
      { month: "Mai", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — gestion de projet agile", "Networking pro — entrepreneuriat"] },
      { month: "Juin", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — leadership & management", "Rencontres d'échange — carrière"] },
      { month: "Juillet", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — finance & pilotage", "Afterwork pro — networking d'été"] },
      { month: "Août", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — IA générative en entreprise", "Veille — tendances du marché"] },
      { month: "Septembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — stratégie digitale", "Networking pro — rentrée"] },
      { month: "Octobre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — personal branding", "Rencontres d'échange — reconversion"] },
      { month: "Novembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — cybersécurité pro", "Afterwork pro — networking"] },
      { month: "Décembre", badge: BADGE, frequency: FREQ, time: TIME, events: ["Masterclass — bilan & tendances IA", "Networking pro — fin d'année"] },
    ],
  },

  seniorshub: {
    eyebrow: "Agenda annuel",
    title: "SeniorsHub — rendez-vous & ateliers",
    intro:
      "Chaque mois, des ateliers et des rencontres conviviales pour apprendre à votre rythme. Horaires indicatifs : 14h – 16h (sous réserve de confirmation).",
    months: [
      { month: "Janvier", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier découverte — smartphone & internet", "Rencontre conviviale — café numérique"] },
      { month: "Février", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — messagerie & WhatsApp", "Rencontre — partage d'expérience"] },
      { month: "Mars", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — l'IA expliquée simplement", "Conférence — sécurité numérique"] },
      { month: "Avril", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — démarches administratives en ligne", "Rencontre conviviale — entraide"] },
      { month: "Mai", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — photos & souvenirs numériques", "Rencontre — transmission intergénérationnelle"] },
      { month: "Juin", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — réseaux sociaux en confiance", "Conférence — bien vivre le numérique"] },
      { month: "Juillet", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — voyages & services en ligne", "Rencontre conviviale — café d'été"] },
      { month: "Août", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — bureautique essentielle", "Rencontre — partage d'expérience"] },
      { month: "Septembre", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — l'IA au quotidien", "Rencontre conviviale — rentrée"] },
      { month: "Octobre", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — protéger ses comptes & arnaques", "Conférence — culture digitale"] },
      { month: "Novembre", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — créer & partager du contenu", "Rencontre — entraide & mentorat"] },
      { month: "Décembre", badge: BADGE, frequency: FREQ_SH, time: TIME_SH, events: ["Atelier — bilan & nouveautés", "Rencontre conviviale — fin d'année"] },
    ],
  },

  ultraexecutive: {
    eyebrow: "Agenda annuel",
    title: "UltraExecutive — agenda des dirigeants",
    intro:
      "Chaque mois, des rendez-vous d'exception pour dirigeants : cercles, keynotes et veille stratégique. Horaires indicatifs : 18h – 21h (sous réserve de confirmation).",
    months: [
      { month: "Janvier", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — vision & stratégie IA", "Keynote — prospective annuelle"] },
      { month: "Février", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — gouvernance des données", "Dîner C-level — networking"] },
      { month: "Mars", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Masterclass — transformation digitale", "Think tank — co-développement"] },
      { month: "Avril", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — leadership augmenté", "Keynote — innovation & marché"] },
      { month: "Mai", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Masterclass — IA & création de valeur", "Dîner C-level — networking"] },
      { month: "Juin", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — conduite du changement", "Think tank — défis sectoriels"] },
      { month: "Juillet", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Immersion résidentielle — stratégie & croissance", "Dîner C-level — networking d'été"] },
      { month: "Août", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Masterclass — IA générative & gouvernance", "Veille stratégique — tendances"] },
      { month: "Septembre", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — rentrée stratégique", "Keynote — cap sur l'année"] },
      { month: "Octobre", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Masterclass — finance & pilotage", "Think tank — co-développement"] },
      { month: "Novembre", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Cercle de dirigeants — cybersécurité & risques", "Dîner C-level — networking"] },
      { month: "Décembre", badge: BADGE, frequency: FREQ_EX, time: TIME_EX, events: ["Bilan stratégique & perspectives", "Gala de fin d'année — dirigeants"] },
    ],
  },

  campus: {
    eyebrow: "Agenda annuel",
    title: "IPMD Campus — la vie du campus",
    intro:
      "Tout au long de l'année, des temps forts rythment la vie étudiante : portes ouvertes, conférences, hackathons et événements de campus.",
    months: [
      { month: "Janvier", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Journée portes ouvertes", "Conférence — métiers du digital & IA"] },
      { month: "Février", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Atelier orientation post-bac", "Soirée d'intégration"] },
      { month: "Mars", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Hackathon étudiant", "Forum des clubs & associations"] },
      { month: "Avril", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Conférence — IA & innovation", "Journée portes ouvertes"] },
      { month: "Mai", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Forum entreprises & stages", "Projets étudiants — démo day"] },
      { month: "Juin", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Semaine de la création digitale", "Soirée de fin d'année"] },
      { month: "Juillet", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Sessions d'admission", "Journée portes ouvertes d'été"] },
      { month: "Août", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Préparation à la rentrée", "Sessions d'admission"] },
      { month: "Septembre", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Journées d'intégration", "Forum des clubs"] },
      { month: "Octobre", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Rentrée académique", "Conférence de rentrée — tendances IA"] },
      { month: "Novembre", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Hackathon inter-promos", "Forum entreprises & alternance"] },
      { month: "Décembre", badge: BADGE_EVT, frequency: FREQ_CAMPUS, time: TIME_CAMPUS, events: ["Démo day des projets", "Soirée de fin d'année"] },
    ],
  },

  professionnel: {
    eyebrow: "Agenda annuel",
    title: "IPMD Professionnel — rendez-vous des professionnels",
    intro:
      "Chaque mois, des rendez-vous pour les professionnels en formation : conférences métiers, networking et forums emploi. Horaires indicatifs : 18h – 20h.",
    months: [
      { month: "Janvier", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Conférence — se reconvertir dans le digital", "Networking pro"] },
      { month: "Février", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Masterclass — IA au travail", "Rencontre — alternance & financement"] },
      { month: "Mars", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Conférence — métiers en tension", "Forum emploi & partenaires"] },
      { month: "Avril", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Masterclass — data & décision", "Networking pro"] },
      { month: "Mai", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Atelier — concilier emploi & formation", "Rencontre alumni pro"] },
      { month: "Juin", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Conférence — entrepreneuriat", "Forum emploi"] },
      { month: "Juillet", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Sessions d'admission", "Networking pro d'été"] },
      { month: "Août", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Préparation à la rentrée", "Sessions d'admission"] },
      { month: "Septembre", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Conférence de rentrée", "Networking pro"] },
      { month: "Octobre", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Masterclass — leadership", "Forum emploi & alternance"] },
      { month: "Novembre", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Conférence — cybersécurité pro", "Rencontre alumni pro"] },
      { month: "Décembre", badge: BADGE_EVT, frequency: FREQ_PRO, time: TIME_PRO, events: ["Bilan & tendances métiers", "Networking de fin d'année"] },
    ],
  },

  gouvernance: {
    eyebrow: "Agenda annuel",
    title: "IPMD Executive — agenda des dirigeants",
    intro:
      "Chaque mois, des rendez-vous d'exception pour dirigeants et décideurs : conférences stratégiques, tables rondes et networking de haut niveau. Horaires indicatifs : 18h – 21h.",
    months: [
      { month: "Janvier", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Conférence — diriger à l'ère de l'IA", "Dîner de dirigeants"] },
      { month: "Février", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Table ronde — gouvernance & data", "Networking C-level"] },
      { month: "Mars", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Masterclass — transformation digitale", "Think tank dirigeants"] },
      { month: "Avril", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Conférence — leadership augmenté", "Dîner de dirigeants"] },
      { month: "Mai", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Table ronde — création de valeur & IA", "Networking C-level"] },
      { month: "Juin", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Conférence — conduite du changement", "Think tank dirigeants"] },
      { month: "Juillet", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Immersion résidentielle — stratégie", "Dîner de dirigeants"] },
      { month: "Août", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Masterclass — IA & gouvernance", "Veille stratégique"] },
      { month: "Septembre", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Conférence de rentrée stratégique", "Networking C-level"] },
      { month: "Octobre", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Table ronde — finance & pilotage", "Think tank dirigeants"] },
      { month: "Novembre", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Conférence — cybersécurité & risques", "Dîner de dirigeants"] },
      { month: "Décembre", badge: BADGE_EVT, frequency: FREQ_GOUV, time: TIME_GOUV, events: ["Bilan stratégique & perspectives", "Gala des dirigeants"] },
    ],
  },

  entreprise: {
    eyebrow: "Agenda annuel",
    title: "Entreprise & Organisation — rendez-vous B2B",
    intro:
      "Chaque mois, des rendez-vous pour les organisations : petits-déjeuners, webinaires et ateliers pour monter en compétence et innover.",
    months: [
      { month: "Janvier", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Petit-déjeuner — IA & productivité en entreprise", "Webinaire — former ses équipes au digital"] },
      { month: "Février", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Atelier — automatisation des processus", "Rencontre partenaires & RH"] },
      { month: "Mars", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Petit-déjeuner — transformation digitale", "Webinaire — data & décision"] },
      { month: "Avril", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Atelier — IA générative au travail", "Rencontre — formation sur mesure"] },
      { month: "Mai", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Petit-déjeuner — cybersécurité en entreprise", "Webinaire — recruter les talents du digital"] },
      { month: "Juin", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Atelier — marketing & vente B2B", "Rencontre partenaires"] },
      { month: "Juillet", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Webinaire — bilan mi-année & IA", "Atelier sur mesure (sur demande)"] },
      { month: "Août", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Préparation des plans de formation", "Rencontre — besoins entreprises"] },
      { month: "Septembre", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Petit-déjeuner de rentrée — IA & stratégie", "Webinaire — feuille de route digitale"] },
      { month: "Octobre", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Atelier — gouvernance des données", "Rencontre partenaires & RH"] },
      { month: "Novembre", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Petit-déjeuner — innovation & IA", "Webinaire — fidéliser ses talents"] },
      { month: "Décembre", badge: BADGE_EVT, frequency: FREQ_ENT, time: TIME_ENT, events: ["Bilan annuel & tendances", "Rencontre partenaires — fin d'année"] },
    ],
  },
};

/** Renvoie l'agenda d'un univers (null si aucun). */
export function getAgenda(universeId: string): Agenda | null {
  return AGENDA_BY_UNIVERSE[universeId] ?? null;
}
