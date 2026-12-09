import { REGLEMENT_BOOTCAMP_VERSION } from "./reglement";

/**
 * Consentements recueillis par le formulaire de demande d'inscription aux Bootcamps.
 * La version acceptée est enregistrée avec la date (inscription_requests.terms_* / privacy_*).
 * ⚠️ Changer la version ici dès que le texte correspondant est modifié.
 */
export const TERMS_VERSION = REGLEMENT_BOOTCAMP_VERSION;
export const TERMS_URL = "/conditions-inscription";
export const PRIVACY_VERSION = "confidentialite-2026-10";
export const PRIVACY_URL = "/politique-de-confidentialite";

/** Conditions de participation aux événements (texte affiché dans le formulaire événement). */
export const EVENT_TERMS_VERSION = "evenements-2026-12";
