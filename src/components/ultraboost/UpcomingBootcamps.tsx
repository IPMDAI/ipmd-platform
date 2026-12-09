"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { bootcampPath, bootcampStatus, getCertificate, isBootcampOpen, getUpcoming, getUpcomingGroups, hasFormationPages, shareTitle, type UpcomingBootcamp } from "@/data/upcoming-bootcamps";
import { THEMES } from "./bootcamp-theme";
import { BootcampKeyInfo, BootcampProgramme, closedStatusLabel, inscriptionHref as inscriptionHrefFor } from "./BootcampDetails";
import { STATUS_BADGE, STATUS_LABEL } from "@/data/content-status";
import { ShareButton } from "./ShareButton";
import { LineIcon, type IconName } from "./LineIcon";

const META = (label: string, value: string, icon: string, extra?: string) => ({ label, value, icon, extra });


/** Section « Prochains bootcamps » d'un univers (rien si aucune session). */
export function UpcomingBootcamps({ universeId }: { universeId: string }) {
  if (getUpcoming(universeId).length === 0) return null;
  return (
    <Section variant="light">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-ipmd-red px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
          Sessions à venir
        </span>
        <h2 className="text-2xl font-extrabold tracking-tight text-ipmd-black sm:text-3xl">
          Prochains bootcamps
        </h2>
      </div>
      <p className="mt-2 max-w-2xl text-black/60">
        Des sessions à <strong>dates fixes</strong> et <strong>places limitées</strong>. Une session terminée
        est remplacée par une nouvelle ; la date peut être reportée si le nombre minimum de participants
        n&apos;est pas atteint. Réservez tôt.
      </p>
      <div className="mt-8">
        <UpcomingBootcampsGrid universeId={universeId} />
      </div>
    </Section>
  );
}

/** Grille des sessions à venir (cartes + modal), sans en-tête — réutilisable. */
export function UpcomingBootcampsGrid({ universeId }: { universeId: string }) {
  const list = getUpcoming(universeId);
  const [selected, setSelected] = useState<UpcomingBootcamp | null>(null);
  const groups = getUpcomingGroups(universeId);
  const [formatId, setFormatId] = useState(groups?.formats[0]?.id ?? "");
  const [query, setQuery] = useState("");
  if (list.length === 0) return null;

  // Classement par format (2e colonne) et recherche (sans accents ni majuscules).
  const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = norm(query.trim());
  const currentFormat = groups?.formats.find((f) => f.id === formatId) ?? groups?.formats[0];
  const formatItems = currentFormat ? list.filter((b) => b.format === currentFormat.id) : [];
  const searchGroups = groups && q
    ? groups.formats
        .map((format) => ({
          format,
          items: list.filter((b) => b.format === format.id && norm(`${b.title} ${b.description} ${b.date} ${format.label} ${format.certificate}`).includes(q)),
        }))
        .filter((g) => g.items.length > 0)
    : [];

  // Design clair (cartes photo, icônes au trait, Partager) : UltraBoost, UltraJobs, UltraExecutive, SeniorsHub.
  const isLight = hasFormationPages(universeId);
  const shareText = (b: UpcomingBootcamp) => shareTitle(b.title);
  const t = isLight ? THEMES.light : THEMES.dark;

  // Les sessions au programme détaillé (modules validés) transmettent leur id (b)
  // au formulaire, qui affiche alors le titre et les dates. Les autres gardent le lien d'origine.
  const inscriptionHref = (b: UpcomingBootcamp) => inscriptionHrefFor(universeId, b);


  const renderCard = (b: UpcomingBootcamp) => {
    const luxe = b.variant === "luxe";
    return (
      <article
        key={b.id}
        className={`flex flex-col overflow-hidden rounded-3xl ${t.card} ${luxe ? t.cardLuxe : ""}`}
      >
        {/* Bandeau image */}
        <div
          className={`relative flex ${t.bandH} items-end p-4 ${luxe ? t.bandLuxe : t.band}`}
        >
          {b.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.image} alt={b.title} className={`absolute inset-0 h-full w-full object-cover ${t.img}`} />
          )}
          <div className="relative flex flex-wrap gap-2">
            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ipmd-black shadow-sm">
              {b.badge}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${t.pill2}`}>
              80 % de pratique
            </span>
          </div>
        </div>
        {t.goldLine && <div className={t.goldLine} aria-hidden="true" />}

        <div className={`flex flex-1 flex-col ${t.bodyPad}`}>
          <h3 className={`text-lg font-extrabold leading-snug ${t.title}`}>{b.title}</h3>
          {b.subtitle && (
            <p className={`mt-0.5 text-[11px] font-bold uppercase tracking-wide ${t.subtitle}`}>{b.subtitle}</p>
          )}
          <p className={`mt-2 text-sm leading-relaxed ${t.desc}`}>{b.description}</p>

          {b.highlights && (
            <p className={`mt-3 text-sm font-semibold ${t.highlight}`}>{b.highlights.join("  ·  ")}</p>
          )}
          {b.audience && <p className={`mt-1 text-xs ${t.audience}`}>🔒 {b.audience}</p>}

          {/* Infos pratiques + boutons, calés en bas pour aligner les cartes d'une même rangée */}
          <div className={t.infoWrap}>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {(isLight
                ? [
                    META("Date", b.date, "📅"),
                    ...(b.volume ? [META("Volume horaire", b.volume, "⏱️")] : []),
                    META("Places limitées", b.places, "👥"),
                    META("Lieu", b.location, "📍"),
                    META("Frais de participation", b.price, "💳"),
                  ]
                : [
                    META("Date", b.date, "📅", b.duration),
                    META("Places limitées", b.places, "👥"),
                    META("Lieu", b.location, "📍"),
                    META("Frais de participation", b.price, "💳"),
                  ]
              ).map((m, _i, arr) => {
                const isPrice = m.label === "Frais de participation";
                // En version claire (5 encadrés), « Places » occupe toute la largeur.
                const wide = arr.length === 5 && m.label === "Places limitées";
                return (
                  <div key={m.label} className={`rounded-xl p-3 ${wide ? "col-span-2" : ""} ${isPrice ? t.tilePrice : t.tile}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-wide ${t.tileLabel}`}>{m.icon} {m.label}</p>
                    <p className={`mt-0.5 ${isPrice ? t.priceValue : `font-semibold ${t.tileValue}`}`}>{m.value}</p>
                    {m.extra && <p className={`mt-1 text-xs font-semibold ${t.extra}`}>⏱️ {m.extra}</p>}
                  </div>
                );
              })}
            </div>

            {t.divider && <div className={t.divider} aria-hidden="true" />}

            {/* Sessions / horaires */}
            <div className={`${t.slotsMt} rounded-xl p-3 ${t.tile}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wide ${t.tileLabel}`}>⏰ {b.slotsLabel ?? "Sessions disponibles (au choix)"}</p>
              <div className={`mt-1 text-sm ${t.slotsList}`}>
                {b.slots.map((s) => (
                  <span key={s} className={`font-semibold ${t.check}`}>{t.slotMark} <span className={t.slotText}>{s}</span></span>
                ))}
              </div>
              {b.slotsNote && <p className={`mt-1 text-[11px] ${t.note}`}>{b.slotsNote}</p>}
            </div>

            {t.divider && <div className={t.divider} aria-hidden="true" />}

            <div className={t.btnRow}>
              <button
                type="button"
                onClick={() => setSelected(b)}
                className={`rounded-full text-sm font-semibold transition-colors ${t.btnSize} ${t.btnSecondary}`}
              >
                Consulter le programme
              </button>
              <Link
                href={inscriptionHref(b)}
                className={`rounded-full text-sm font-bold transition-colors ${t.btnSize} ${t.btnPrimary}`}
              >
                Demande d&apos;inscription →
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  };

  /**
   * Carte COMPACTE (UltraBoost, classement par formats) : pensée pour afficher
   * les quatre formations d'un format en grille 2 × 2 et les comparer d'un coup d'œil.
   * Description sur 2 lignes (texte complet dans « Consulter le programme »).
   */
  const renderCompactCard = (b: UpcomingBootcamp) => {
    const muted = "font-normal text-neutral-500";
    const row = "flex gap-1.5";
    const ico = (name: IconName) => (
      <LineIcon name={name} className="mt-[2px] h-3.5 w-3.5 text-ipmd-red sm:h-4 sm:w-4" />
    );
    return (
      <article
        key={b.id}
        className="@container flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white text-neutral-800 shadow-[0_4px_18px_-8px_rgba(0,0,0,0.14)] transition-shadow hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.2)]"
      >
        <div className="flex flex-1 flex-col p-2.5 sm:p-3.5 lg:[@media(max-height:800px)]:p-2.5">
          {/* Photo entière (format 3:2, sans rien dessus) + intitulé, certificat, description, partage */}
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3.5">
            <Link
              href={bootcampPath(universeId, b)}
              aria-label={`Voir la page de la formation ${b.title}`}
              className="block shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-neutral-200 sm:w-[40%] lg:[@media(max-height:800px)]:w-[32%]"
            >
              {b.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={b.image}
                  alt={b.title}
                  className="aspect-[3/2] w-full object-contain transition-transform duration-300 hover:scale-[1.03]"
                />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              {!isBootcampOpen(b) && (
                <span className={`mb-1 w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_BADGE[bootcampStatus(b)]}`}>
                  {STATUS_LABEL[bootcampStatus(b)]}
                </span>
              )}
              <h3 className="text-[14px] font-extrabold leading-snug text-ipmd-red sm:text-[16.5px] lg:[@media(max-height:800px)]:text-[15px]">
                <Link href={bootcampPath(universeId, b)} className="hover:underline">
                  {b.title}
                </Link>
              </h3>
              {getCertificate(universeId, b) && (
                <p className="mt-0.5 flex items-start gap-1 text-[11px] font-semibold leading-snug text-neutral-600 sm:text-[12px]">
                  <LineIcon name="graduation" className="mt-px h-3.5 w-3.5 text-ipmd-red" />
                  {getCertificate(universeId, b)}
                </p>
              )}
              {/* Texte complet sur la page de la formation et dans « Consulter le programme ». */}
              <p
                className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-neutral-600 max-sm:hidden @[540px]:line-clamp-5 lg:[@media(max-height:920px)]:hidden"
                title={b.description}
              >
                {b.description}
              </p>
            </div>
          </div>

          {/* Infos + prix + boutons calés en bas : les cartes d'une rangée restent alignées */}
          <div className="mt-auto pt-2 sm:pt-2.5">
            {/* Infos : 1 colonne, ou 2 colonnes (infos | horaires) sur les cartes larges, sans espace vide */}
            <div className="rounded-lg bg-neutral-50 px-2 py-1.5 text-[11.5px] font-semibold leading-snug text-neutral-900 ring-1 ring-neutral-200/80 sm:px-3 sm:text-[13px] @[540px]:grid @[540px]:grid-cols-[1.3fr_1fr] @[540px]:gap-x-4 lg:[@media(max-height:800px)]:py-1 lg:[@media(max-height:800px)]:leading-[1.3]">
              <ul className="space-y-0.5 lg:[@media(max-height:800px)]:space-y-0">
                <li className={row}>{ico("calendar")}<span>{b.date}</span></li>
                {(b.volume ?? b.duration) && (
                  <li className={row}>
                    {ico("timer")}
                    <span><span className={muted}>Volume horaire :</span> {b.volume ?? b.duration}</span>
                  </li>
                )}
                <li className={row}>
                  {ico("pin")}
                  <span><span className={muted}>Lieu :</span> {b.location}</span>
                </li>
                <li className={row}>{ico("users")}<span>{b.places}</span></li>
              </ul>
              {b.slots.length > 0 && <div className={`mt-0.5 @[540px]:mt-0 ${row}`}>
                {ico("clock")}
                <span>
                  <span className={muted}>{b.slotsLabel ?? "Sessions disponibles (au choix)"} :</span>
                  {b.slots.map((sl) => (
                    <span key={sl} className="block">
                      <span className="text-neutral-400">•</span> {sl}
                    </span>
                  ))}
                </span>
              </div>}
            </div>

            <div className="mt-2 flex flex-col items-start gap-0 rounded-lg bg-neutral-50 px-2 py-1 ring-1 ring-neutral-200/80 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-3">
              <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-neutral-500 sm:text-[10px]">
                <LineIcon name="wallet" className="h-3.5 w-3.5 text-neutral-500" /> Frais de participation
              </span>
              <span className="whitespace-nowrap text-base font-extrabold text-ipmd-red sm:text-lg lg:[@media(max-height:800px)]:text-base">{b.price}</span>
            </div>

            <div className="mt-2 flex flex-col gap-1.5 border-t border-neutral-200 pt-2 lg:flex-row lg:flex-wrap lg:gap-2">
              <button
                type="button"
                onClick={() => setSelected(b)}
                className="flex-1 whitespace-nowrap rounded-full border border-ipmd-red bg-white px-1 py-1.5 text-center text-[11.5px] font-semibold sm:px-3 sm:text-[13px] lg:min-w-[9rem] lg:[@media(max-height:800px)]:py-1 text-ipmd-red transition-colors hover:bg-ipmd-red/5"
              >
                Consulter le programme
              </button>
              {isBootcampOpen(b) ? <Link
                href={inscriptionHref(b)}
                className="flex-1 whitespace-nowrap rounded-full border border-ipmd-red bg-ipmd-red px-1 py-1.5 text-center text-[11.5px] font-bold sm:px-3 sm:text-[13px] lg:min-w-[9rem] lg:[@media(max-height:800px)]:py-1 text-white shadow-sm transition-colors hover:bg-ipmd-red-dark"
              >
                Demande d&apos;inscription<span className="max-sm:hidden lg:@max-[480px]:hidden"> →</span>
              </Link> : (
                <span
                  aria-disabled="true"
                  title={closedStatusLabel(b)}
                  className="flex-1 cursor-default whitespace-nowrap rounded-full border border-neutral-300 bg-neutral-100 px-1 py-1.5 text-center text-[11.5px] font-bold text-neutral-600 sm:px-3 sm:text-[13px] lg:min-w-[9rem] lg:[@media(max-height:800px)]:py-1"
                >
                  {STATUS_LABEL[bootcampStatus(b)]}
                </span>
              )}
              {/* Partager : en fin de ligne (icône seule sur les cartes étroites d'ordinateur) */}
              <ShareButton
                path={bootcampPath(universeId, b)}
                title={shareText(b)}
                text={shareText(b)}
                variant="row"
                className="lg:shrink-0 lg:[@media(max-height:800px)]:py-1"
                labelClassName="lg:@max-[480px]:hidden"
              />
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <>
      {groups ? (
        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-4">
          {/* Colonne des formats (2e colonne) + recherche */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <label className="relative block">
              <span className="sr-only">Rechercher un bootcamp</span>
              <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                <LineIcon name="search" className="h-4 w-4" />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un bootcamp…"
                className="w-full rounded-full border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-800 shadow-sm outline-none transition placeholder:text-neutral-400 focus:border-ipmd-red/50 focus:ring-2 focus:ring-ipmd-red/15"
              />
            </label>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2 md:grid-cols-3 lg:flex lg:flex-col">
              {groups.formats.map((f, i, all) => {
                const isActive = !q && f.id === currentFormat?.id;
                // Nombre impair : la dernière catégorie occupe toute la largeur en 2 colonnes.
                const lastAlone = all.length % 2 === 1 && i === all.length - 1;
                return (
                  <li key={f.id} className={lastAlone ? "sm:col-span-2 md:col-span-1" : ""}>
                    <button
                      type="button"
                      onClick={() => {
                        setFormatId(f.id);
                        setQuery("");
                      }}
                      aria-current={isActive}
                      className={`flex h-full w-full items-start gap-2 rounded-2xl border px-2.5 py-2 text-left transition-colors lg:gap-1.5 lg:px-2 lg:py-2.5 ${
                        isActive ? "border-ipmd-red/30 bg-white shadow-sm" : "border-black/5 bg-ipmd-light hover:bg-white"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 ${
                          isActive ? "bg-ipmd-red/10 text-ipmd-red ring-ipmd-red/20" : "bg-white text-neutral-500 ring-neutral-200"
                        }`}
                        aria-hidden="true"
                      >
                        <LineIcon name={f.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-extrabold leading-tight text-ipmd-red lg:whitespace-nowrap lg:text-[12.5px]">{f.label}</span>
                        <span className={`mt-0.5 block text-[12px] leading-snug ${isActive ? "font-semibold text-neutral-900" : "text-neutral-700"}`}>
                          {f.certificate}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Cartes du format choisi (3e colonne) ou résultats de recherche */}
          <div className="mt-4 min-w-0 lg:mt-0">
            {q ? (
              searchGroups.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-500">
                  Aucun bootcamp ne correspond à « {query.trim()} ».
                </p>
              ) : (
                <div className="space-y-8">
                  {searchGroups.map(({ format, items }) => (
                    <section key={format.id}>
                      <h3 className="mb-3 text-sm font-bold text-neutral-600">
                        <span className="text-ipmd-red">{format.label}</span> · {format.certificate}
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 max-lg:[&>*:only-child]:col-span-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2 bootcamp-grid-wide">{items.map(renderCompactCard)}</div>
                    </section>
                  ))}
                </div>
              )
            ) : (
              currentFormat && (
                <>
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 lg:[@media(max-height:800px)]:hidden">
                    <h3 className="text-lg font-extrabold text-ipmd-black">
                      {currentFormat.label}
                      <span className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-neutral-600 sm:ml-2 sm:mt-0 sm:inline-flex">
                        <LineIcon name="graduation" className="h-4 w-4 text-ipmd-red" /> {currentFormat.certificate}
                      </span>
                    </h3>
                    <span className="text-xs font-semibold text-neutral-500">
                      {formatItems.length > 0
                        ? `${formatItems.length} session${formatItems.length > 1 ? "s" : ""}`
                        : "Prochainement"}
                    </span>
                  </div>
                  {formatItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 max-lg:[&>*:only-child]:col-span-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2 bootcamp-grid-wide lg:[@media(max-height:800px)]:gap-3">{formatItems.map(renderCompactCard)}</div>
                  ) : (
                    <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
                      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-ipmd-red/10 text-ipmd-red ring-1 ring-ipmd-red/20">
                        <LineIcon name={currentFormat.icon} className="h-6 w-6" />
                      </span>
                      <p className="mt-2 text-xl font-extrabold text-ipmd-red">Prochainement</p>
                      <p className="mx-auto mt-1 max-w-md text-sm text-neutral-700">
                        Les formations du <strong>{currentFormat.label}</strong> menant au{" "}
                        <strong>{currentFormat.certificate}</strong> seront annoncées très bientôt.
                      </p>
                    </div>
                  )}
                </>
              )
            )}
          </div>
        </div>
      ) : (
        isLight ? (
          // Univers sans formats : même carte que UltraBoost, deux par rangée sur grand écran.
          <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 max-lg:[&>*:only-child]:col-span-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2 bootcamp-grid-wide lg:[@media(max-height:800px)]:gap-3">
            {list.map(renderCompactCard)}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">{list.map(renderCard)}</div>
        )
      )}

      {/* Modal Programme */}
      {selected && (
        <div
          className={`fixed inset-0 z-[120] flex items-center justify-center p-4 ${t.overlay}`}
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl ${t.modal}`}
            onClick={(e) => e.stopPropagation()}
          >
            {t.goldLine && <div className={`sticky top-0 z-10 ${t.goldLine}`} aria-hidden="true" />}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ipmd-black">
                    {selected.badge}
                  </span>
                  <h3 className={`mt-2 text-xl font-extrabold leading-snug ${t.title}`}>{selected.title}</h3>
                  {selected.subtitle && (
                    <p className={`text-[11px] font-bold uppercase tracking-wide ${t.subtitle}`}>{selected.subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Fermer"
                  className={`shrink-0 rounded-lg p-1 ${t.close}`}
                >
                  ✕
                </button>
              </div>

              <p className={`mt-3 text-sm leading-relaxed ${t.modalDesc}`}>{selected.description}</p>

              {selected.highlights && (
                <p className={`mt-3 text-sm font-semibold ${t.highlight}`}>{selected.highlights.join("  ·  ")}</p>
              )}
              {selected.audience && <p className={`mt-1 text-xs ${t.audience}`}>🔒 {selected.audience}</p>}

              <div className="mt-4">
                <BootcampKeyInfo b={selected} universeId={universeId} t={t} />
              </div>
              <BootcampProgramme b={selected} universeId={universeId} t={t} />

              {isLight && (
                <Link
                  href={bootcampPath(universeId, selected)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ipmd-red hover:underline"
                >
                  <LineIcon name="link" className="h-4 w-4" /> Ouvrir la page de la formation
                </Link>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {isBootcampOpen(selected) ? (
                  <Link
                    href={inscriptionHref(selected)}
                    className={`flex-1 whitespace-nowrap rounded-full px-6 py-3 text-center text-sm font-bold transition-colors ${t.btnPrimary}`}
                  >
                    Demande d&apos;inscription
                  </Link>
                ) : (
                  <span aria-disabled="true" className="flex-1 rounded-full border border-neutral-300 bg-neutral-100 px-6 py-3 text-center text-sm font-bold text-neutral-600">
                    {closedStatusLabel(selected)}
                  </span>
                )}
                {isLight && (
                  <ShareButton
                    path={bootcampPath(universeId, selected)}
                    title={shareText(selected)}
                    text={shareText(selected)}
                    variant="solid"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className={`rounded-full px-6 py-3 text-sm font-semibold transition-colors ${t.modalBtnClose}`}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
