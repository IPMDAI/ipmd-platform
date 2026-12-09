import Link from "next/link";
import { STATUS_BADGE, STATUS_LABEL, isRegistrationOpen } from "@/data/content-status";
import { ACCESS_BADGE, ACCESS_LABEL, eventInscriptionHref, type IpmdEvent } from "@/data/events-2027";
import { LineIcon } from "@/components/ultraboost/LineIcon";

/**
 * Carte d'un événement (agenda, webinaire, format du hub) : fond blanc, couleurs unies.
 * Badge d'accès (gratuit / payant / sur invitation) distinct des Bootcamps certifiants.
 * Le bouton d'inscription n'apparaît que si le statut est « inscriptions_ouvertes ».
 */
export function EventCard({ e, compact = false, hideAction = false }: { e: IpmdEvent; compact?: boolean; hideAction?: boolean }) {
  const open = isRegistrationOpen(e.status);
  const when = [e.date ?? (e.month ? `${e.month} 2027 · date à confirmer` : null), e.time].filter(Boolean).join(" · ");
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      {e.image && !compact && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image} alt="" loading="lazy" className="aspect-[16/9] w-full bg-neutral-100 object-cover" />
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {e.month && !e.date && (
            <span className="rounded-full bg-ipmd-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{e.month}</span>
          )}
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${ACCESS_BADGE[e.access]}`}>
            {ACCESS_LABEL[e.access]}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_BADGE[e.status]}`}>
            {STATUS_LABEL[e.status]}
          </span>
        </div>
        <p className="mt-2 text-xs font-bold uppercase tracking-wide text-ipmd-red">{e.type}</p>
        <h3 className={`mt-1 font-extrabold leading-snug tracking-tight text-ipmd-black ${compact ? "text-base" : "text-[17px] sm:text-lg"}`}>{e.title}</h3>
        {e.description && <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{e.description}</p>}

        <ul className="mt-3 space-y-1 text-[13px] font-semibold text-neutral-800">
          {when && (
            <li className="flex gap-1.5"><LineIcon name="calendar" className="mt-[2px] h-4 w-4 shrink-0 text-ipmd-red" />{when}</li>
          )}
          {e.place && (
            <li className="flex gap-1.5"><LineIcon name="pin" className="mt-[2px] h-4 w-4 shrink-0 text-ipmd-red" />{e.place}</li>
          )}
          {e.audience && (
            <li className="flex gap-1.5"><LineIcon name="users" className="mt-[2px] h-4 w-4 shrink-0 text-ipmd-red" />Public : {e.audience}</li>
          )}
          {e.speaker && (
            <li className="flex gap-1.5"><LineIcon name="graduation" className="mt-[2px] h-4 w-4 shrink-0 text-ipmd-red" />{e.speaker}</li>
          )}
          <li className="flex gap-1.5">
            <LineIcon name="wallet" className="mt-[2px] h-4 w-4 shrink-0 text-ipmd-red" />
            {e.price ?? e.accessNote ?? ACCESS_LABEL[e.access]}
            {typeof e.capacity === "number" && <span className="font-normal text-neutral-500"> · {e.capacity} places</span>}
          </li>
        </ul>

        {!hideAction && <div className="mt-auto pt-4">
          {open ? (
            <Link
              href={eventInscriptionHref(e)}
              className="block rounded-full bg-ipmd-red px-4 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-ipmd-red-dark"
            >
              S&apos;inscrire à l&apos;événement
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="block rounded-full border border-neutral-300 bg-neutral-100 px-4 py-2.5 text-center text-sm font-bold text-neutral-600"
            >
              {e.status === "prochainement" ? "Inscriptions bientôt ouvertes" : `${STATUS_LABEL[e.status]} · inscriptions fermées`}
            </span>
          )}
        </div>}
      </div>
    </article>
  );
}

/** Légende : Bootcamp certifiant ≠ événements (aucune certification). */
export function EventsLegend() {
  return (
    <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
      <span className="rounded-full bg-blue-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Bootcamp certifiant</span>
      <span>= formation avec certification ·</span>
      <span className="rounded-full bg-green-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Gratuit</span>
      <span className="rounded-full bg-amber-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Payant</span>
      <span className="rounded-full bg-slate-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Sur invitation</span>
      <span>= événements, sans certification.</span>
    </p>
  );
}
