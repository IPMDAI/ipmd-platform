import { bootcampStatus, getCertificate, type UpcomingBootcamp } from "@/data/upcoming-bootcamps";
import { STATUS_LABEL } from "@/data/content-status";
import type { BootcampTheme } from "./bootcamp-theme";
import { LineIcon, type IconName } from "./LineIcon";

/**
 * Contenu d'une formation, partagé par la fenêtre « Consulter le programme »
 * (catalogue) et la page individuelle de la formation : une seule source,
 * aucune duplication de contenu.
 */

type Props = { b: UpcomingBootcamp; universeId: string; t: BootcampTheme };

/** Icône : trait monochrome (thème clair) ou émoji d'origine (thème sombre). */
function Glyph({ t, emoji, name, className = "h-4 w-4 text-ipmd-red" }: { t: BootcampTheme; emoji: string; name: IconName; className?: string }) {
  return t.mono ? <LineIcon name={name} className={`inline-block align-[-3px] ${className}`} /> : <>{emoji}</>;
}

function Heading({ t, icon, name, label }: { t: BootcampTheme; icon: string; name: IconName; label: string }) {
  return (
    <h4 className={`${t.headingMt} text-sm font-bold ${t.heading}`}>
      <span className={t.headingAccent}><Glyph t={t} emoji={icon} name={name} /></span> {label}
    </h4>
  );
}

/** Encadré des informations clés : certification, date, volume, lieu, places, frais. */
export function BootcampKeyInfo({ b, universeId, t }: Props) {
  const certificate = getCertificate(universeId, b);
  return (
    <div className={`space-y-1 text-sm ${t.infoBox}`}>
      {certificate && (
        <p><span className={t.infoLabel}><Glyph t={t} emoji="🎓" name="graduation" /> Certification :</span> <span className="font-semibold">{certificate}</span></p>
      )}
      <p><span className={t.infoLabel}><Glyph t={t} emoji="📅" name="calendar" /> Date :</span> {b.date}</p>
      {b.volume ? (
        <p><span className={t.infoLabel}><Glyph t={t} emoji="⏱️" name="timer" /> Volume horaire :</span> {b.volume}</p>
      ) : b.duration ? (
        <p><span className={t.infoLabel}><Glyph t={t} emoji="⏱️" name="timer" /> Durée totale :</span> {b.duration}</p>
      ) : null}
      <p><span className={t.infoLabel}><Glyph t={t} emoji="📍" name="pin" /> Lieu :</span> {b.location}</p>
      <p><span className={t.infoLabel}><Glyph t={t} emoji="👥" name="users" /> Places :</span> {b.places}</p>
      <p><span className={t.infoLabel}><Glyph t={t} emoji="💳" name="wallet" /> Frais de participation :</span> <span className={t.modalPrice}>{b.price}</span></p>
    </div>
  );
}

/** Horaires, objectifs (général + spécifiques) et modules du programme. */
export function BootcampProgramme({ b, t, hideSlots = false }: Props & { hideSlots?: boolean }) {
  return (
    <>
      {!hideSlots && b.slots.length > 0 && (
        <>
          <Heading t={t} icon="⏰" name="clock" label={b.slotsLabel ?? "Sessions disponibles (au choix)"} />
          <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
            {b.slots.map((s) => (
              <li key={s} className="flex gap-2"><span className={t.check}>{t.slotMark}</span>{s}</li>
            ))}
          </ul>
          {b.slotsNote && <p className={`mt-1 text-[11px] ${t.note}`}>{b.slotsNote}</p>}
        </>
      )}

      {b.generalObjective && (
        <>
          <Heading t={t} icon="🎯" label="Objectif général" name="target" />
          <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{b.generalObjective}</p>
        </>
      )}

      {b.objectives ? (
        <>
          <Heading t={t} icon="✅" name="check" label="Objectifs spécifiques" />
          <p className={`mt-1 text-xs ${t.small}`}>À l&apos;issue du bootcamp, les participants seront capables de :</p>
          <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
            {b.objectives.map((o) => (
              <li key={o} className="flex gap-2"><span className={t.check}>•</span>{o}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Heading t={t} icon="🎯" label="Objectifs" name="target" />
          <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
            <li className="flex gap-2"><span className={t.check}>•</span>Une pédagogie 80 % pratique, orientée résultats concrets et immédiatement applicables.</li>
            <li className="flex gap-2"><span className={t.check}>•</span>Des mises en situation et livrables sur des cas réels, encadrés par des experts.</li>
            <li className="flex gap-2"><span className={t.check}>•</span>Un plan d&apos;action personnalisé pour déployer les acquis dans votre activité.</li>
          </ul>
        </>
      )}

      {b.modules && (
        <>
          <Heading t={t} icon="📚" name="book" label="Programme du bootcamp" />
          {b.pedagogy && (
            <p className={`mt-1 text-xs ${t.small}`}>
              Approche pédagogique : <span className={t.pedagogy}>{b.pedagogy}</span>
            </p>
          )}
          <ol className={`mt-2 space-y-1.5 text-sm ${t.body}`}>
            {b.modules.map((m, i) => (
              <li key={m} className={`flex gap-3 rounded-lg px-3 py-2 ${t.moduleRow}`}>
                <span className={`shrink-0 font-bold ${t.moduleNum}`}>Module {String(i + 1).padStart(2, "0")}</span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </>
      )}

      {b.prerequisites && (
        <>
          <Heading t={t} icon="🔑" name="check" label="Prérequis" />
          <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{b.prerequisites}</p>
        </>
      )}
      {b.outcomes && (
        <>
          <Heading t={t} icon="💼" name="target" label="Débouchés" />
          <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{b.outcomes}</p>
        </>
      )}

      <p className={`mt-4 text-[11px] ${t.note}`}>
        Places fixes et limitées. La session peut être reportée si le nombre minimum de participants n&apos;est pas atteint.
      </p>
    </>
  );
}

/** Libellé affiché à la place du bouton d'inscription quand elle est fermée. */
export function closedStatusLabel(b: UpcomingBootcamp): string {
  const s = bootcampStatus(b);
  return s === "prochainement" ? "Inscriptions bientôt ouvertes" : `${STATUS_LABEL[s]} · inscriptions fermées`;
}

/** Lien « Demande d'inscription » propre à la formation (formulaire pré-rempli). */
export function inscriptionHref(universeId: string, b: UpcomingBootcamp): string {
  // Toujours la formation exacte : le formulaire la fixe (programme + formation non modifiables).
  return `/inscription-bootcamp?u=${universeId}&b=${encodeURIComponent(b.id)}`;
}
