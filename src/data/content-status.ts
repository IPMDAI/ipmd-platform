/**
 * Statuts communs aux contenus publics (Bootcamps, événements, webinaires).
 * - brouillon            : invisible du public.
 * - prochainement        : visible, dates/tarifs non validés, inscriptions fermées.
 * - inscriptions_ouvertes: visible, inscription possible (seul statut qui l'autorise).
 * - complet / termine / annule : visibles, inscriptions fermées.
 */
export type ContentStatus =
  | "brouillon"
  | "prochainement"
  | "inscriptions_ouvertes"
  | "complet"
  | "termine"
  | "annule";

export const STATUS_LABEL: Record<ContentStatus, string> = {
  brouillon: "Brouillon",
  prochainement: "Prochainement",
  inscriptions_ouvertes: "Inscriptions ouvertes",
  complet: "Complet",
  termine: "Terminé",
  annule: "Annulé",
};

/** Couleurs unies du badge de statut (fond + texte). */
export const STATUS_BADGE: Record<ContentStatus, string> = {
  brouillon: "bg-neutral-200 text-neutral-700",
  prochainement: "bg-amber-100 text-amber-900 ring-1 ring-amber-300",
  inscriptions_ouvertes: "bg-green-700 text-white",
  complet: "bg-neutral-800 text-white",
  termine: "bg-neutral-200 text-neutral-700",
  annule: "bg-red-100 text-red-800 ring-1 ring-red-200",
};

/** Seul « inscriptions_ouvertes » permet de s'inscrire. */
export function isRegistrationOpen(status: ContentStatus): boolean {
  return status === "inscriptions_ouvertes";
}

/** Libellé du bouton qui remplace « S'inscrire » quand les inscriptions sont fermées. */
export function closedLabel(status: ContentStatus): string {
  return status === "inscriptions_ouvertes" ? "" : STATUS_LABEL[status];
}
