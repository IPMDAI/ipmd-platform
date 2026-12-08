import { getCertificate, type UpcomingBootcamp } from "@/data/upcoming-bootcamps";
import type { BootcampTheme } from "./bootcamp-theme";

/**
 * Contenu d'une formation, partagé par la fenêtre « Consulter le programme »
 * (catalogue) et la page individuelle de la formation : une seule source,
 * aucune duplication de contenu.
 */

type Props = { b: UpcomingBootcamp; universeId: string; t: BootcampTheme };

function Heading({ t, icon, label }: { t: BootcampTheme; icon: string; label: string }) {
  return (
    <h4 className={`${t.headingMt} text-sm font-bold ${t.heading}`}>
      <span className={t.headingAccent}>{icon}</span> {label}
    </h4>
  );
}

/** Encadré des informations clés : certification, date, volume, lieu, places, frais. */
export function BootcampKeyInfo({ b, universeId, t }: Props) {
  const certificate = getCertificate(universeId, b);
  return (
    <div className={`space-y-1 text-sm ${t.infoBox}`}>
      {certificate && (
        <p><span className={t.infoLabel}>🎓 Certification :</span> <span className="font-semibold">{certificate}</span></p>
      )}
      <p><span className={t.infoLabel}>📅 Date :</span> {b.date}</p>
      {b.volume ? (
        <p><span className={t.infoLabel}>⏱️ Volume horaire :</span> {b.volume}</p>
      ) : b.duration ? (
        <p><span className={t.infoLabel}>⏱️ Durée totale :</span> {b.duration}</p>
      ) : null}
      <p><span className={t.infoLabel}>📍 Lieu :</span> {b.location}</p>
      <p><span className={t.infoLabel}>👥 Places :</span> {b.places}</p>
      <p><span className={t.infoLabel}>💳 Frais de participation :</span> <span className={t.modalPrice}>{b.price}</span></p>
    </div>
  );
}

/** Horaires, objectifs (général + spécifiques) et modules du programme. */
export function BootcampProgramme({ b, t, hideSlots = false }: Props & { hideSlots?: boolean }) {
  return (
    <>
      {!hideSlots && (
        <>
          <Heading t={t} icon="⏰" label={b.slotsLabel ?? "Créneaux disponibles (au choix)"} />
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
          <Heading t={t} icon="🎯" label="Objectif général" />
          <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{b.generalObjective}</p>
        </>
      )}

      {b.objectives ? (
        <>
          <Heading t={t} icon="✅" label="Objectifs spécifiques" />
          <p className={`mt-1 text-xs ${t.small}`}>À l&apos;issue du bootcamp, les participants seront capables de :</p>
          <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
            {b.objectives.map((o) => (
              <li key={o} className="flex gap-2"><span className={t.check}>•</span>{o}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Heading t={t} icon="🎯" label="Objectifs" />
          <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
            <li className="flex gap-2"><span className={t.check}>•</span>Une pédagogie 80 % pratique, orientée résultats concrets et immédiatement applicables.</li>
            <li className="flex gap-2"><span className={t.check}>•</span>Des mises en situation et livrables sur des cas réels, encadrés par des experts.</li>
            <li className="flex gap-2"><span className={t.check}>•</span>Un plan d&apos;action personnalisé pour déployer les acquis dans votre activité.</li>
          </ul>
        </>
      )}

      {b.modules && (
        <>
          <Heading t={t} icon="📚" label="Programme du bootcamp" />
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

      <p className={`mt-4 text-[11px] ${t.note}`}>
        Places fixes et limitées. La session peut être reportée si le nombre minimum de participants n&apos;est pas atteint.
      </p>
    </>
  );
}

/** Lien « Demande d'inscription » propre à la formation (formulaire pré-rempli). */
export function inscriptionHref(universeId: string, b: UpcomingBootcamp): string {
  return b.modules
    ? `/inscription-bootcamp?u=${universeId}&b=${encodeURIComponent(b.id)}`
    : `/inscription-bootcamp?u=${universeId}`;
}
