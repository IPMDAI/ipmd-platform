/**
 * Programme événementiel 2027 des quatre univers Bootcamps (validé le 9 décembre 2026).
 * Les événements NE délivrent PAS de certification (≠ Bootcamps certifiants).
 *
 * Règles : aucune ancienne date ni ancien tarif repris. Le mois est proposé ;
 * date exacte, lieu, intervenant, places et tarif restent « à confirmer » tant
 * qu'ils ne sont pas validés. Seul le statut « inscriptions_ouvertes » affiche
 * le bouton d'inscription (formulaire /inscription-evenement, distinct des Bootcamps).
 */
import type { ContentStatus } from "./content-status";

export type EventAccess = "gratuit" | "payant" | "invitation";

export type IpmdEvent = {
  /** Identifiant stable (enregistré avec chaque inscription). */
  id: string;
  universe: string;
  /** agenda = agenda annuel ; webinaire = en ligne ; hub = format récurrent du hub. */
  kind: "agenda" | "webinaire" | "hub";
  /** Mois proposé (« Janvier »…), absent pour les formats récurrents. */
  month?: string;
  /** Type d'événement (Apéro Digital & E-Business, Masterclass, Afterwork…). */
  type: string;
  title: string;
  description?: string;
  access: EventAccess;
  status: ContentStatus;
  image?: string;
  /** Date exacte validée (sinon « date à confirmer »). */
  date?: string;
  time?: string;
  place?: string;
  audience?: string;
  speaker?: string;
  /** Places disponibles (nombre), si fixé. */
  capacity?: number;
  /** Tarif validé (événements payants uniquement). */
  price?: string;
  /** Précision sur la gratuité ou le tarif (ex. « à confirmer »). */
  accessNote?: string;
};

export const ACCESS_LABEL: Record<EventAccess, string> = {
  gratuit: "Événement gratuit",
  payant: "Événement payant",
  invitation: "Sur invitation",
};

/** Couleurs unies des badges d'accès. */
export const ACCESS_BADGE: Record<EventAccess, string> = {
  gratuit: "bg-green-700 text-white",
  payant: "bg-amber-700 text-white",
  invitation: "bg-slate-600 text-white",
};

/** Rythme indicatif de l'agenda de chaque univers (sans restriction de jours dans le mois). */
export const AGENDA_RHYTHM: Record<string, string> = {
  ultrajobs: "Soirées 18 h – 20 h · IPMD – Abidjan (à confirmer)",
  ultraboost: "Afterworks 18 h – 20 h (à confirmer)",
  ultraexecutive: "Un rendez-vous par mois · 18 h – 21 h (à confirmer)",
  seniorshub: "En journée · 14 h – 16 h (à confirmer)",
};

export const EVENTS_2027: IpmdEvent[] = [
  // ── ultrajobs · agenda annuel (HubSkills)
  {"id": "ultrajobs-2027-apero-digital-ia-opportunite-ou-menace", "universe": "ultrajobs", "kind": "agenda", "month": "Janvier", "type": "Apéro Digital & E-Business", "title": "Intelligence artificielle : opportunité ou menace ?", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/apero-duo-cafe.jpg", "accessNote": "Inscription gratuite (à confirmer)", "date": "Jeudi 28 janvier 2027", "time": "18 h – 20 h", "place": "IPMD – Abidjan", "audience": "18-30 ans", "description": "Un Apéro Digital & E-Business pour débattre, avec des intervenants et la communauté UltraJobs, des opportunités et des risques de l'intelligence artificielle pour l'emploi et l'entrepreneuriat des jeunes."},
  {"id": "ultrajobs-2027-fevrier-cv-linkedin-entretien-decrocher-son-premier-emploi", "universe": "ultrajobs", "kind": "agenda", "month": "Février", "type": "Atelier HubSkills", "title": "CV, LinkedIn & entretien : décrocher son premier emploi", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/entretien-conseil-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-mars-freelance-trouver-ses-premiers-clients-grace-au-digital", "universe": "ultrajobs", "kind": "agenda", "month": "Mars", "type": "Apéro Digital & E-Business", "title": "Freelance : trouver ses premiers clients grâce au digital", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/duo-etudiants-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-avril-hackathon-ultrajobs-solutions-ia-pour-les-pme", "universe": "ultrajobs", "kind": "agenda", "month": "Avril", "type": "Hackathon", "title": "Hackathon UltraJobs — solutions IA pour les PME", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/public-jeunes/etudiants-ipmd-atelier.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultrajobs-2027-mai-forum-emploi-stages-du-digital", "universe": "ultrajobs", "kind": "agenda", "month": "Mai", "type": "Forum", "title": "Forum emploi & stages du digital", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/networking-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-juin-e-commerce-paiement-mobile-vendre-en-ligne-en-cote-d-ivoire", "universe": "ultrajobs", "kind": "agenda", "month": "Juin", "type": "Apéro Digital & E-Business", "title": "E-commerce & paiement mobile : vendre en ligne en Côte d'Ivoire", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/graphisme-design/creatrice-tablette-boutique.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-juillet-pitch-day-visionpreneur-presenter-son-projet-a-un-jury", "universe": "ultrajobs", "kind": "agenda", "month": "Juillet", "type": "Pitch Day", "title": "Pitch Day VISIONPRENEUR — présenter son projet à un jury", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/soutenance-presentation-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-aout-soft-skills-prise-de-parole-et-travail-en-equipe", "universe": "ultrajobs", "kind": "agenda", "month": "Août", "type": "Atelier HubSkills", "title": "Soft skills : prise de parole et travail en équipe", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/conference-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-septembre-portes-ouvertes-ultrajobs-decouvrir-les-bootcamps-2027-2028", "universe": "ultrajobs", "kind": "agenda", "month": "Septembre", "type": "Journée portes ouvertes", "title": "Portes ouvertes UltraJobs — découvrir les Bootcamps 2027-2028", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/promo-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-octobre-createurs-de-contenu-vivre-de-sa-creativite", "universe": "ultrajobs", "kind": "agenda", "month": "Octobre", "type": "Apéro Digital & E-Business", "title": "Créateurs de contenu : vivre de sa créativité", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/graphisme-design/designer-casque-ecran.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-novembre-hackathon-cybersecurite-data", "universe": "ultrajobs", "kind": "agenda", "month": "Novembre", "type": "Hackathon", "title": "Hackathon cybersécurité & data", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/infrastructure-datacenter/salle-informatique-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultrajobs-2027-decembre-bilan-de-l-annee-et-tendances-ia-2028", "universe": "ultrajobs", "kind": "agenda", "month": "Décembre", "type": "Apéro Digital & E-Business", "title": "Bilan de l'année et tendances IA 2028", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/intelligence-artificielle/robot-abidjan.jpg", "accessNote": "Gratuit (à confirmer)"},
  // ── ultraboost · agenda annuel (HubPro)
  {"id": "ultraboost-2027-janvier-agents-ia-ce-qui-change-dans-nos-metiers-en-2027", "universe": "ultraboost", "kind": "agenda", "month": "Janvier", "type": "Masterclass", "title": "Agents IA : ce qui change dans nos métiers en 2027", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/intelligence-artificielle/main-robot-ordinateur.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraboost-2027-fevrier-afterwork-hubpro-managers-experts", "universe": "ultraboost", "kind": "agenda", "month": "Février", "type": "Afterwork networking", "title": "Afterwork HubPro — managers & experts", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/networking-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-mars-cybersecurite-les-nouvelles-menaces-pour-les-entreprises", "universe": "ultraboost", "kind": "agenda", "month": "Mars", "type": "Conférence", "title": "Cybersécurité : les nouvelles menaces pour les entreprises", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/cybersecurite/developpeurs-concentres.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-avril-piloter-par-la-donnee-avec-power-bi", "universe": "ultraboost", "kind": "agenda", "month": "Avril", "type": "Masterclass", "title": "Piloter par la donnée avec Power BI", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/data-bi/analyste-ecrans-donnees.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraboost-2027-mai-afterwork-hubpro-femmes-leaders-du-digital", "universe": "ultraboost", "kind": "agenda", "month": "Mai", "type": "Afterwork networking", "title": "Afterwork HubPro — femmes leaders du digital", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/data-bi/manager-tablette-graphiques.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-juin-automatiser-son-service-en-une-soiree", "universe": "ultraboost", "kind": "agenda", "month": "Juin", "type": "Atelier", "title": "Automatiser son service en une soirée", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/automatisation/checklist-processus.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraboost-2027-juillet-marketing-digital-les-leviers-qui-rapportent-en-2027", "universe": "ultraboost", "kind": "agenda", "month": "Juillet", "type": "Conférence", "title": "Marketing digital : les leviers qui rapportent en 2027", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/marketing-communication/ecran-digital-marketing.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-septembre-portes-ouvertes-ultraboost-rentree-professionnelle", "universe": "ultraboost", "kind": "agenda", "month": "Septembre", "type": "Journée portes ouvertes", "title": "Portes ouvertes UltraBoost — rentrée professionnelle", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/jpo-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-octobre-conduite-du-changement-et-adoption-de-l-ia", "universe": "ultraboost", "kind": "agenda", "month": "Octobre", "type": "Masterclass", "title": "Conduite du changement et adoption de l'IA", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/public-pros/reunion-equipe-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraboost-2027-novembre-afterwork-hubpro-rh-transformation", "universe": "ultraboost", "kind": "agenda", "month": "Novembre", "type": "Afterwork networking", "title": "Afterwork HubPro — RH & transformation", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/ebusiness-entrepreneuriat/equipe-reunion.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-decembre-remise-des-certificats-ultraboost-networking", "universe": "ultraboost", "kind": "agenda", "month": "Décembre", "type": "Cérémonie", "title": "Remise des certificats UltraBoost & networking", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/evenements/diplomee-ipmd.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  // ── ultraexecutive · agenda annuel (HubExecutive)
  {"id": "ultraexecutive-2027-janvier-feuille-de-route-ia-2027-priorites-des-directions", "universe": "ultraexecutive", "kind": "agenda", "month": "Janvier", "type": "Petit-déjeuner des dirigeants", "title": "Feuille de route IA 2027 : priorités des directions", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/public-dirigeants/dirigeant-costume.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-mars-cyber-resilience-exercice-de-crise-entre-pairs", "universe": "ultraexecutive", "kind": "agenda", "month": "Mars", "type": "Cercle de dirigeants", "title": "Cyber-résilience : exercice de crise entre pairs", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/public-dirigeants/comite-direction.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-avril-donnees-souverainete-et-regulation-de-l-ia", "universe": "ultraexecutive", "kind": "agenda", "month": "Avril", "type": "Dîner-débat", "title": "Données, souveraineté et régulation de l'IA", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/public-pros/conseil-administration-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraexecutive-2027-juin-leadership-a-l-ere-de-l-ia", "universe": "ultraexecutive", "kind": "agenda", "month": "Juin", "type": "Keynote", "title": "Leadership à l'ère de l'IA", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/evenements/conference-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraexecutive-2027-septembre-seminaire-de-rentree-des-dirigeants", "universe": "ultraexecutive", "kind": "agenda", "month": "Septembre", "type": "Immersion résidentielle", "title": "Séminaire de rentrée des dirigeants", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/public-pros/reunion-equipe-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraexecutive-2027-novembre-co-developpement-financer-la-transformation-digitale", "universe": "ultraexecutive", "kind": "agenda", "month": "Novembre", "type": "Think tank", "title": "Co-développement : financer la transformation digitale", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/public-dirigeants/dirigeant-bureau.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-decembre-soiree-hubexecutive-remise-des-certificats", "universe": "ultraexecutive", "kind": "agenda", "month": "Décembre", "type": "Soirée de gala", "title": "Soirée HubExecutive & remise des certificats", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/evenements/equipe-ipmd-groupe.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  // ── seniorshub · agenda annuel (HubSavoir)
  {"id": "seniorshub-2027-janvier-bien-demarrer-avec-son-smartphone-en-2027", "universe": "seniorshub", "kind": "agenda", "month": "Janvier", "type": "Café numérique", "title": "Bien démarrer avec son smartphone en 2027", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/public-seniors/seniors-tablettes.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-fevrier-demarches-en-ligne-et-services-publics", "universe": "seniorshub", "kind": "agenda", "month": "Février", "type": "Atelier HubSavoir", "title": "Démarches en ligne et services publics", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/public-seniors/senior-ordinateur-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-mars-l-ia-expliquee-simplement-opportunites-et-precautions", "universe": "seniorshub", "kind": "agenda", "month": "Mars", "type": "Conférence", "title": "L'IA expliquée simplement : opportunités et précautions", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/presentation-classe-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-avril-arnaques-en-ligne-savoir-les-dejouer", "universe": "seniorshub", "kind": "agenda", "month": "Avril", "type": "Café numérique", "title": "Arnaques en ligne : savoir les déjouer", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/public-seniors/senior-casque-ordinateur.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-mai-seniors-jeunes-echange-d-experiences-et-de-competences", "universe": "seniorshub", "kind": "agenda", "month": "Mai", "type": "Rencontre intergénérationnelle", "title": "Seniors & jeunes : échange d'expériences et de compétences", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/communaute-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-juin-garder-le-lien-photos-appels-video-et-whatsapp", "universe": "seniorshub", "kind": "agenda", "month": "Juin", "type": "Atelier HubSavoir", "title": "Garder le lien : photos, appels vidéo et WhatsApp", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/data-bi/bureau-visioconference.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-septembre-portes-ouvertes-seniorshub", "universe": "seniorshub", "kind": "agenda", "month": "Septembre", "type": "Journée portes ouvertes", "title": "Portes ouvertes SeniorsHub", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/seniors-atelier-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-octobre-transmettre-son-expertise-conseil-mentorat-formation", "universe": "seniorshub", "kind": "agenda", "month": "Octobre", "type": "Conférence", "title": "Transmettre son expertise : conseil, mentorat, formation", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/entretien-conseil-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-novembre-creer-son-profil-d-expert-sur-linkedin", "universe": "seniorshub", "kind": "agenda", "month": "Novembre", "type": "Atelier", "title": "Créer son profil d'expert sur LinkedIn", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/public-seniors/senior-portrait.jpg", "accessNote": "Tarif à valider"},
  {"id": "seniorshub-2027-decembre-fete-de-fin-d-annee-hubsavoir", "universe": "seniorshub", "kind": "agenda", "month": "Décembre", "type": "Rencontre conviviale", "title": "Fête de fin d'année HubSavoir", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/equipe-ipmd-groupe.jpg", "accessNote": "Gratuit (à confirmer)"},
  // ── ultrajobs · webinaires
  {"id": "ultrajobs-2027-webinaire-fevrier-les-metiers-du-digital-qui-recrutent-en-2027", "universe": "ultrajobs", "kind": "webinaire", "month": "Février", "type": "Webinaire", "title": "Les métiers du digital qui recrutent en 2027", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-webinaire-avril-construire-son-portfolio-en-ligne", "universe": "ultrajobs", "kind": "webinaire", "month": "Avril", "type": "Webinaire", "title": "Construire son portfolio en ligne", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-webinaire-juin-freelance-fixer-ses-prix-et-facturer", "universe": "ultrajobs", "kind": "webinaire", "month": "Juin", "type": "Webinaire", "title": "Freelance : fixer ses prix et facturer", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-webinaire-aout-preparer-un-entretien-avec-l-ia", "universe": "ultrajobs", "kind": "webinaire", "month": "Août", "type": "Webinaire", "title": "Préparer un entretien avec l'IA", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-webinaire-octobre-debuter-en-cybersecurite", "universe": "ultrajobs", "kind": "webinaire", "month": "Octobre", "type": "Webinaire", "title": "Débuter en cybersécurité", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-2027-webinaire-decembre-se-former-en-2028-bien-choisir-son-bootcamp", "universe": "ultrajobs", "kind": "webinaire", "month": "Décembre", "type": "Webinaire", "title": "Se former en 2028 : bien choisir son Bootcamp", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  // ── ultraboost · webinaires
  {"id": "ultraboost-2027-webinaire-fevrier-copilot-gemini-au-bureau", "universe": "ultraboost", "kind": "webinaire", "month": "Février", "type": "Webinaire", "title": "Copilot & Gemini au bureau", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-webinaire-avril-tableaux-de-bord-les-5-erreurs-a-eviter", "universe": "ultraboost", "kind": "webinaire", "month": "Avril", "type": "Webinaire", "title": "Tableaux de bord : les 5 erreurs à éviter", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-webinaire-juin-automatiser-sans-coder", "universe": "ultraboost", "kind": "webinaire", "month": "Juin", "type": "Webinaire", "title": "Automatiser sans coder", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-webinaire-aout-securiser-son-teletravail", "universe": "ultraboost", "kind": "webinaire", "month": "Août", "type": "Webinaire", "title": "Sécuriser son télétravail", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-webinaire-octobre-linkedin-pour-les-managers", "universe": "ultraboost", "kind": "webinaire", "month": "Octobre", "type": "Webinaire", "title": "LinkedIn pour les managers", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-2027-webinaire-decembre-tendances-ia-2028-pour-les-metiers", "universe": "ultraboost", "kind": "webinaire", "month": "Décembre", "type": "Webinaire", "title": "Tendances IA 2028 pour les métiers", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  // ── ultraexecutive · webinaires
  {"id": "ultraexecutive-2027-webinaire-mars-l-ia-dans-les-comites-de-direction", "universe": "ultraexecutive", "kind": "webinaire", "month": "Mars", "type": "Webinaire", "title": "L'IA dans les comités de direction", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-webinaire-mai-cyber-risque-les-questions-que-tout-dirigeant-doit-poser", "universe": "ultraexecutive", "kind": "webinaire", "month": "Mai", "type": "Webinaire", "title": "Cyber-risque : les questions que tout dirigeant doit poser", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-webinaire-juillet-financer-sa-transformation-digitale", "universe": "ultraexecutive", "kind": "webinaire", "month": "Juillet", "type": "Webinaire", "title": "Financer sa transformation digitale", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraexecutive-2027-webinaire-octobre-gouvernance-des-donnees-par-ou-commencer", "universe": "ultraexecutive", "kind": "webinaire", "month": "Octobre", "type": "Webinaire", "title": "Gouvernance des données : par où commencer ?", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  // ── seniorshub · webinaires
  {"id": "seniorshub-2027-webinaire-fevrier-l-ia-expliquee-simplement", "universe": "seniorshub", "kind": "webinaire", "month": "Février", "type": "Webinaire", "title": "L'IA expliquée simplement", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-webinaire-avril-se-proteger-des-arnaques", "universe": "seniorshub", "kind": "webinaire", "month": "Avril", "type": "Webinaire", "title": "Se protéger des arnaques", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-webinaire-juin-garder-le-lien-avec-ses-proches", "universe": "seniorshub", "kind": "webinaire", "month": "Juin", "type": "Webinaire", "title": "Garder le lien avec ses proches", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-webinaire-aout-devenir-consultant-apres-une-carriere", "universe": "seniorshub", "kind": "webinaire", "month": "Août", "type": "Webinaire", "title": "Devenir consultant après une carrière", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-webinaire-octobre-les-demarches-en-ligne-pas-a-pas", "universe": "seniorshub", "kind": "webinaire", "month": "Octobre", "type": "Webinaire", "title": "Les démarches en ligne pas à pas", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-2027-webinaire-decembre-partager-son-savoir-sur-internet", "universe": "seniorshub", "kind": "webinaire", "month": "Décembre", "type": "Webinaire", "title": "Partager son savoir sur internet", "access": "gratuit", "status": "prochainement", "place": "En ligne", "time": "1 h", "accessNote": "Gratuit (à confirmer)"},
  // ── ultrajobs · HubSkills (formats récurrents)
  {"id": "ultrajobs-hub-apero-digital-e-business", "universe": "ultrajobs", "kind": "hub", "type": "HubSkills", "title": "Apéro Digital & E-Business", "description": "Rencontre conviviale autour d'un thème digital ou entrepreneurial, avec intervenants et échanges.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/groupe-selfie-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-hub-visionpreneur", "universe": "ultrajobs", "kind": "hub", "type": "HubSkills", "title": "VISIONPRENEUR", "description": "Parcours d'accompagnement des jeunes porteurs de projets, jusqu'au Pitch Day.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/jury-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultrajobs-hub-hackathon-ultrajobs", "universe": "ultrajobs", "kind": "hub", "type": "HubSkills", "title": "Hackathon UltraJobs", "description": "Défis en équipe sur des cas réels d'entreprises.", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/evenements/classe-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultrajobs-hub-club-soft-skills", "universe": "ultrajobs", "kind": "hub", "type": "HubSkills", "title": "Club soft skills", "description": "Ateliers prise de parole, travail d'équipe et posture professionnelle.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/communaute-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  // ── ultraboost · HubPro (formats récurrents)
  {"id": "ultraboost-hub-afterwork-hubpro", "universe": "ultraboost", "kind": "hub", "type": "HubPro", "title": "Afterwork HubPro", "description": "Networking mensuel entre professionnels, experts et recruteurs.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/equipe-ipmd-groupe.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "ultraboost-hub-masterclass-expertes", "universe": "ultraboost", "kind": "hub", "type": "HubPro", "title": "Masterclass expertes", "description": "Sessions courtes et concrètes animées par des praticiens.", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/evenements/presentation-classe-ipmd.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraboost-hub-club-alumni", "universe": "ultraboost", "kind": "hub", "type": "HubPro", "title": "Club alumni", "description": "Communauté des certifiés UltraBoost : entraide et opportunités.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/communaute-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  // ── ultraexecutive · HubExecutive (formats récurrents)
  {"id": "ultraexecutive-hub-cercle-de-dirigeants", "universe": "ultraexecutive", "kind": "hub", "type": "HubExecutive", "title": "Cercle de dirigeants", "description": "Échanges confidentiels entre pairs sur les décisions stratégiques.", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/public-dirigeants/vision-globale.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  {"id": "ultraexecutive-hub-diners-debats", "universe": "ultraexecutive", "kind": "hub", "type": "HubExecutive", "title": "Dîners-débats", "description": "Un thème, un grand témoin, un échange en petit comité.", "access": "payant", "status": "prochainement", "image": "/images/bootcamps/ebusiness-entrepreneuriat/equipe-reunion.jpg", "accessNote": "Tarif à valider"},
  {"id": "ultraexecutive-hub-think-tank-co-developpement", "universe": "ultraexecutive", "kind": "hub", "type": "HubExecutive", "title": "Think tank & co-développement", "description": "Résolution de défis de dirigeants en intelligence collective.", "access": "invitation", "status": "prochainement", "image": "/images/bootcamps/public-dirigeants/dirigeante-bras-croises.jpg", "accessNote": "Sur invitation · gratuit (à confirmer)"},
  // ── seniorshub · HubSavoir (formats récurrents)
  {"id": "seniorshub-hub-cafe-numerique", "universe": "seniorshub", "kind": "hub", "type": "HubSavoir", "title": "Café numérique", "description": "Rendez-vous convivial pour poser ses questions et apprendre pas à pas.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/ebusiness-entrepreneuriat/equipe-reunion.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-hub-rencontres-intergenerationnelles", "universe": "seniorshub", "kind": "hub", "type": "HubSavoir", "title": "Rencontres intergénérationnelles", "description": "Seniors et jeunes échangent compétences numériques et expérience.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/groupe-selfie-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
  {"id": "seniorshub-hub-club-des-experts", "universe": "seniorshub", "kind": "hub", "type": "HubSavoir", "title": "Club des experts", "description": "Réseau des seniors qui transmettent : mentorat, conseil, formation.", "access": "gratuit", "status": "prochainement", "image": "/images/bootcamps/evenements/jury-ipmd.jpg", "accessNote": "Gratuit (à confirmer)"},
];

/** Mois de l'année, dans l'ordre (tri de l'agenda). */
export const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

/** Événements visibles d'un univers et d'un type (les brouillons sont exclus), triés par mois. */
export function getEvents(universeId: string, kind: IpmdEvent["kind"]): IpmdEvent[] {
  return EVENTS_2027.filter((e) => e.universe === universeId && e.kind === kind && e.status !== "brouillon").sort(
    (a, b) => MONTHS.indexOf(a.month ?? "") - MONTHS.indexOf(b.month ?? ""),
  );
}

/** Un événement visible, par univers et identifiant. */
export function getEventById(universeId: string, id: string): IpmdEvent | undefined {
  return EVENTS_2027.find((e) => e.universe === universeId && e.id === id && e.status !== "brouillon");
}

/** L'univers a-t-il un programme événementiel 2027 ? */
export function hasEvents2027(universeId: string): boolean {
  return EVENTS_2027.some((e) => e.universe === universeId);
}

/** Lien du formulaire d'inscription à un événement (distinct de celui des Bootcamps). */
export function eventInscriptionHref(e: IpmdEvent): string {
  return `/inscription-evenement?u=${e.universe}&e=${encodeURIComponent(e.id)}`;
}

/** Garde-fou : identifiants uniques (le build échoue sinon). */
{
  const seen = new Set<string>();
  for (const e of EVENTS_2027) {
    if (seen.has(e.id)) throw new Error(`Identifiant d'événement en double : ${e.id}`);
    seen.add(e.id);
  }
}
