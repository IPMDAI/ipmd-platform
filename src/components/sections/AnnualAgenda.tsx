import Link from "next/link";
import { getAgenda } from "@/data/agenda";
import { getUpcoming } from "@/data/upcoming-bootcamps";
import { AGENDA_RHYTHM, getEvents, hasEvents2027 } from "@/data/events-2027";
import { EventCard, EventsLegend } from "./EventCard";

/** Agenda annuel d'un univers : temps forts mensuels (rien si aucun agenda). */
export function AnnualAgenda({ universeId }: { universeId: string }) {
  const agenda = getAgenda(universeId);
  if (!agenda) return null;

  // Univers Bootcamps : programme événementiel 2027 (fond blanc, images, statuts).
  if (hasEvents2027(universeId)) {
    const events = getEvents(universeId, "agenda");
    return (
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ipmd-red">{agenda.eyebrow} 2027</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ipmd-black sm:text-3xl">{agenda.title}</h2>
        <p className="mt-3 max-w-3xl text-black/60">{agenda.intro}</p>
        {AGENDA_RHYTHM[universeId] && (
          <p className="mt-2 text-sm font-semibold text-neutral-800">Rythme indicatif : {AGENDA_RHYTHM[universeId]}</p>
        )}
        <EventsLegend />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} e={e} />
          ))}
        </div>
      </div>
    );
  }

  const participationHref = "/contact";
  // Bootcamps à dates fixes : affichés automatiquement dans leur mois (titre, dates, créneaux).
  const bootcamps = getUpcoming(universeId).filter((b) => b.agendaMonth);

  return (
    <div className="rounded-3xl bg-ipmd-black p-5 text-white sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-ipmd-red">{agenda.eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{agenda.title}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/60">{agenda.intro}</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {agenda.months.map((m) => (
          <div key={m.month} className="flex flex-col rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-extrabold text-white">{m.month}</h3>
              <span className="shrink-0 rounded-full bg-ipmd-red px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                {m.badge}
              </span>
            </div>

            <div className="mt-3 space-y-1.5">
              {m.events.map((e) => (
                <p key={e} className="text-sm leading-snug text-white/80">{e}</p>
              ))}
            </div>

            <p className="mt-3 text-xs text-white/50">
              <span className="font-bold text-white/70">Fréquence :</span> {m.frequency}
            </p>
            <p className="text-xs font-semibold text-ipmd-red">{m.time}</p>

            {bootcamps
              .filter((b) => b.agendaMonth === m.month)
              .map((b) => (
                <div key={b.id} className="mt-3 rounded-xl bg-amber-400/10 p-3 ring-1 ring-amber-300/30">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-amber-300">🎓 Bootcamp</p>
                  <p className="mt-0.5 text-sm font-bold text-amber-100">{b.title}</p>
                  <p className="mt-0.5 text-xs text-white/70">📅 {b.date}</p>
                  <p className="text-xs text-white/55">⏰ {b.slots.join(" · ")}</p>
                  <Link
                    href={`/inscription-bootcamp?u=${universeId}&b=${encodeURIComponent(b.id)}`}
                    className="mt-1.5 inline-block text-xs font-bold text-amber-300 hover:underline"
                  >
                    Demande d&apos;inscription →
                  </Link>
                </div>
              ))}

            <Link
              href={participationHref}
              className="mt-4 block rounded-full bg-ipmd-red px-5 py-2.5 text-center text-xs font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-90"
            >
              Demande de participation
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
