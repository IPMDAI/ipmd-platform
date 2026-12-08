"use client";

import { useState } from "react";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { getCertificate, getUpcoming, getUpcomingGroups, type UpcomingBootcamp } from "@/data/upcoming-bootcamps";

const META = (label: string, value: string, icon: string, extra?: string) => ({ label, value, icon, extra });

/**
 * Deux habillages : « light » (fond blanc, rouge IPMD + touches dorées) réservé
 * aux bootcamps UltraBoost ; « dark » (fond noir d'origine) pour les autres univers.
 */
const THEMES = {
  light: {
    card: "bg-white text-neutral-800 border border-neutral-200/80 shadow-[0_6px_24px_-8px_rgba(0,0,0,0.12)] hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.18)] transition-shadow",
    cardLuxe: "",
    band: "from-amber-100 via-white to-white",
    bandLuxe: "from-amber-100 via-white to-white",
    img: "opacity-100",
    goldLine: "h-[3px] bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300",
    pill2: "bg-white/90 text-ipmd-red shadow-sm",
    title: "text-ipmd-red",
    subtitle: "text-amber-700",
    desc: "text-neutral-700",
    highlight: "text-amber-700",
    audience: "text-neutral-500",
    tile: "bg-neutral-50 ring-1 ring-neutral-200/80",
    tilePrice: "bg-gradient-to-br from-amber-50 to-white ring-1 ring-amber-300/70",
    tileLabel: "text-neutral-500",
    tileValue: "text-neutral-900",
    priceValue: "whitespace-nowrap text-base font-extrabold text-ipmd-red sm:text-xl",
    extra: "text-amber-700",
    check: "text-amber-600",
    slotText: "text-neutral-800",
    note: "text-neutral-500",
    btnSecondary: "bg-white text-ipmd-red border border-ipmd-red hover:bg-ipmd-red/5",
    btnPrimary: "bg-ipmd-red text-white border border-ipmd-red shadow-sm hover:bg-ipmd-red-dark",
    // Fenêtre « Consulter le programme »
    overlay: "bg-neutral-900/50 backdrop-blur-sm",
    modal: "bg-white text-neutral-800 border border-neutral-200 shadow-2xl",
    close: "text-neutral-500 hover:bg-neutral-100",
    modalDesc: "text-neutral-700",
    infoBox: "rounded-xl bg-neutral-50 p-4 ring-1 ring-neutral-200/80",
    infoLabel: "text-neutral-500",
    modalPrice: "font-extrabold text-ipmd-red",
    heading: "text-neutral-900",
    headingAccent: "text-amber-600",
    body: "text-neutral-700",
    small: "text-neutral-500",
    pedagogy: "font-semibold text-amber-700",
    moduleRow: "bg-neutral-50 ring-1 ring-neutral-200/80",
    moduleNum: "text-ipmd-red",
    modalBtnClose: "bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50",
    // Mise en page (cartes harmonisées : infos et boutons calés en bas)
    bandH: "h-36",
    infoWrap: "mt-auto pt-4",
    slotsMt: "",
    btnRow: "flex flex-wrap gap-2",
    btnSize: "min-w-[11rem] flex-1 whitespace-nowrap px-3 py-2.5 text-center",
    headingMt: "mt-5",
    bodyPad: "p-5 sm:p-6",
    divider: "my-4 h-px bg-gradient-to-r from-transparent via-neutral-300 to-transparent",
    slotsList: "flex flex-col gap-1",
    slotMark: "•",
  },
  dark: {
    card: "bg-ipmd-black text-white shadow-xl ring-1 ring-amber-400/20",
    cardLuxe: "ring-amber-300/50",
    band: "from-amber-500/25 via-ipmd-black to-ipmd-black",
    bandLuxe: "from-amber-700/40 via-ipmd-black to-ipmd-black",
    img: "opacity-70",
    goldLine: "",
    pill2: "bg-white/15 text-white backdrop-blur",
    title: "text-amber-200",
    subtitle: "text-amber-300/80",
    desc: "text-white/70",
    highlight: "text-amber-200",
    audience: "text-white/55",
    tile: "bg-white/5 ring-1 ring-white/10",
    tilePrice: "bg-white/5 ring-1 ring-white/10",
    tileLabel: "text-white/45",
    tileValue: "text-white/90",
    priceValue: "font-semibold text-white/90",
    extra: "text-amber-200",
    check: "text-amber-200",
    slotText: "text-white/80",
    note: "text-white/45",
    btnSecondary: "text-amber-200 ring-1 ring-amber-300/40 hover:bg-amber-400/10",
    btnPrimary: "bg-amber-400 text-ipmd-black hover:opacity-90",
    overlay: "bg-black/70",
    modal: "bg-ipmd-black text-white ring-1 ring-amber-300/30",
    close: "text-white/60 hover:bg-white/10",
    modalDesc: "text-white/75",
    infoBox: "border-y border-white/10 py-3",
    infoLabel: "text-white/55",
    modalPrice: "font-bold text-amber-200",
    heading: "text-amber-300",
    headingAccent: "",
    body: "text-white/70",
    small: "text-white/50",
    pedagogy: "font-semibold text-amber-200",
    moduleRow: "bg-white/5 ring-1 ring-white/10",
    moduleNum: "text-amber-300",
    modalBtnClose: "text-white/70 ring-1 ring-white/15 hover:bg-white/10",
    bandH: "h-32",
    infoWrap: "mt-4 flex flex-1 flex-col",
    slotsMt: "mt-3",
    btnRow: "mt-auto flex gap-2 pt-5",
    btnSize: "px-4 py-2",
    headingMt: "mt-4",
    bodyPad: "p-5",
    divider: "",
    slotsList: "flex flex-wrap gap-x-4 gap-y-1",
    slotMark: "✓",
  },
} as const;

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

  const isLight = universeId === "ultraboost";
  const t = isLight ? THEMES.light : THEMES.dark;

  // Les sessions au programme détaillé (modules validés) transmettent leur id (b)
  // au formulaire, qui affiche alors le titre et les dates. Les autres gardent le lien d'origine.
  const inscriptionHref = (b: UpcomingBootcamp) =>
    b.modules
      ? `/inscription-bootcamp?u=${universeId}&b=${encodeURIComponent(b.id)}`
      : `/inscription-bootcamp?u=${universeId}`;

  const heading = (icon: string, label: string) => (
    <h4 className={`${t.headingMt} text-sm font-bold ${t.heading}`}>
      <span className={t.headingAccent}>{icon}</span> {label}
    </h4>
  );

  const renderCard = (b: UpcomingBootcamp) => {
    const luxe = b.variant === "luxe";
    return (
      <article
        key={b.id}
        className={`flex flex-col overflow-hidden rounded-3xl ${t.card} ${luxe ? t.cardLuxe : ""}`}
      >
        {/* Bandeau image / dégradé */}
        <div
          className={`relative flex ${t.bandH} items-end bg-gradient-to-br p-4 ${luxe ? t.bandLuxe : t.band}`}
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

            {/* Créneaux / horaires */}
            <div className={`${t.slotsMt} rounded-xl p-3 ${t.tile}`}>
              <p className={`text-[10px] font-bold uppercase tracking-wide ${t.tileLabel}`}>⏰ {b.slotsLabel ?? "Créneaux disponibles (au choix)"}</p>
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
    return (
      <article
        key={b.id}
        className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white text-neutral-800 shadow-[0_4px_18px_-8px_rgba(0,0,0,0.14)] transition-shadow hover:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.2)]"
      >
        <div className="relative flex h-12 items-end bg-gradient-to-br from-amber-100 via-white to-white px-2 pb-1.5 sm:px-3 sm:pb-2 lg:[@media(max-height:800px)]:h-9 lg:[@media(max-height:800px)]:pb-1">
          {b.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.image} alt={b.title} className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="relative flex flex-wrap gap-1.5">
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-bold uppercase leading-tight tracking-wide text-ipmd-black shadow-sm sm:text-[10px]">
              {b.badge}
            </span>
            <span className="hidden rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ipmd-red shadow-sm sm:inline">
              80 % de pratique
            </span>
          </div>
        </div>
        <div className="h-[3px] bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300" aria-hidden="true" />

        <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2 sm:px-4 sm:pb-3.5 sm:pt-3 lg:[@media(max-height:800px)]:pb-2.5 lg:[@media(max-height:800px)]:pt-2">
          <h3 className="text-[13px] font-extrabold leading-snug text-ipmd-red sm:text-[15px]">{b.title}</h3>
          {getCertificate(universeId, b) && (
            <p className="mt-0.5 text-[11px] font-bold leading-snug text-amber-700 sm:text-[12px]">
              🎓 {getCertificate(universeId, b)}
            </p>
          )}
          {/* Texte complet dans « Consulter le programme ». Sur ordinateur peu haut : 1 ligne (≤ 920 px)
              puis masqué (≤ 800 px) pour garder les quatre cartes visibles ensemble. */}
          <p
            className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-neutral-700 max-sm:hidden lg:[@media(max-height:920px)]:hidden"
            title={b.description}
          >
            {b.description}
          </p>

          {/* Infos + prix + boutons calés en bas : les cartes d'une rangée restent alignées */}
          <div className="mt-auto pt-2 sm:pt-2.5">
            <ul className="space-y-0.5 rounded-lg bg-neutral-50 px-2 py-1.5 text-[11.5px] font-semibold leading-snug text-neutral-900 ring-1 ring-neutral-200/80 sm:px-3 sm:text-[13px] lg:[@media(max-height:800px)]:space-y-0 lg:[@media(max-height:800px)]:leading-[1.3] lg:[@media(max-height:800px)]:py-1">
              <li className="flex gap-1"><span aria-hidden="true">📅</span><span>{b.date}</span></li>
              <li className="flex gap-1.5">
                <span aria-hidden="true">⏱️</span>
                <span><span className={muted}>Volume horaire :</span> {b.volume ?? b.duration}</span>
              </li>
              <li className="flex gap-1.5">
                <span aria-hidden="true">📍</span>
                <span><span className={muted}>Lieu :</span> {b.location}</span>
              </li>
              <li className="flex gap-1.5"><span aria-hidden="true">👥</span><span>{b.places}</span></li>
              <li className="flex gap-1.5">
                <span aria-hidden="true">⏰</span>
                <span>
                  <span className={muted}>{b.slotsLabel ?? "Créneaux disponibles (au choix)"} :</span>
                  {b.slots.map((sl) => (
                    <span key={sl} className="block">
                      <span className="text-amber-600">•</span> {sl}
                    </span>
                  ))}
                </span>
              </li>
            </ul>

            <div className="mt-2 flex flex-col items-start gap-0 rounded-lg bg-gradient-to-br from-amber-50 to-white px-2 py-1 ring-1 ring-amber-300/70 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-3">
              <span className="text-[9px] font-bold uppercase tracking-wide text-neutral-500 sm:text-[10px]">💳 Frais de participation</span>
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
              <Link
                href={inscriptionHref(b)}
                className="flex-1 whitespace-nowrap rounded-full border border-ipmd-red bg-ipmd-red px-1 py-1.5 text-center text-[11.5px] font-bold sm:px-3 sm:text-[13px] lg:min-w-[9rem] lg:[@media(max-height:800px)]:py-1 text-white shadow-sm transition-colors hover:bg-ipmd-red-dark"
              >
                Demande d&apos;inscription<span className="max-sm:hidden"> →</span>
              </Link>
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
              <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">🔍</span>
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
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm ring-1 lg:h-6 lg:w-6 lg:text-xs ${
                          isActive ? "bg-ipmd-red/10 ring-ipmd-red/20" : "bg-white ring-amber-300/60"
                        }`}
                        aria-hidden="true"
                      >
                        {f.icon}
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
                      <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2">{items.map(renderCompactCard)}</div>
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
                      <span className="block text-sm font-semibold text-amber-700 sm:ml-2 sm:inline">
                        {currentFormat.icon} {currentFormat.certificate}
                      </span>
                    </h3>
                    <span className="text-xs font-semibold text-neutral-500">
                      {formatItems.length > 0
                        ? `${formatItems.length} session${formatItems.length > 1 ? "s" : ""}`
                        : "Prochainement"}
                    </span>
                  </div>
                  {formatItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2">{formatItems.map(renderCompactCard)}</div>
                  ) : (
                    <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50 to-white p-8 text-center shadow-sm">
                      <p className="text-3xl" aria-hidden="true">{currentFormat.icon}</p>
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
        <div className="grid gap-6 lg:grid-cols-2">{list.map(renderCard)}</div>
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

              <div className={`mt-4 space-y-1 text-sm ${t.infoBox}`}>
                {getCertificate(universeId, selected) && (
                  <p><span className={t.infoLabel}>🎓 Certification :</span> <span className="font-semibold">{getCertificate(universeId, selected)}</span></p>
                )}
                <p><span className={t.infoLabel}>📅 Date :</span> {selected.date}</p>
                {selected.volume ? (
                  <p><span className={t.infoLabel}>⏱️ Volume horaire :</span> {selected.volume}</p>
                ) : selected.duration ? (
                  <p><span className={t.infoLabel}>⏱️ Durée totale :</span> {selected.duration}</p>
                ) : null}
                <p><span className={t.infoLabel}>📍 Lieu :</span> {selected.location}</p>
                <p><span className={t.infoLabel}>👥 Places :</span> {selected.places}</p>
                <p><span className={t.infoLabel}>💳 Frais de participation :</span> <span className={t.modalPrice}>{selected.price}</span></p>
              </div>

              {heading("⏰", selected.slotsLabel ?? "Créneaux disponibles (au choix)")}
              <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
                {selected.slots.map((s) => (
                  <li key={s} className="flex gap-2"><span className={t.check}>{t.slotMark}</span>{s}</li>
                ))}
              </ul>
              {selected.slotsNote && <p className={`mt-1 text-[11px] ${t.note}`}>{selected.slotsNote}</p>}

              {selected.generalObjective && (
                <>
                  {heading("🎯", "Objectif général")}
                  <p className={`mt-1 text-sm leading-relaxed ${t.body}`}>{selected.generalObjective}</p>
                </>
              )}

              {selected.objectives ? (
                <>
                  {heading("✅", "Objectifs spécifiques")}
                  <p className={`mt-1 text-xs ${t.small}`}>À l&apos;issue du bootcamp, les participants seront capables de :</p>
                  <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
                    {selected.objectives.map((o) => (
                      <li key={o} className="flex gap-2"><span className={t.check}>•</span>{o}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  {heading("🎯", "Objectifs")}
                  <ul className={`mt-1 space-y-1 text-sm ${t.body}`}>
                    <li className="flex gap-2"><span className={t.check}>•</span>Une pédagogie 80 % pratique, orientée résultats concrets et immédiatement applicables.</li>
                    <li className="flex gap-2"><span className={t.check}>•</span>Des mises en situation et livrables sur des cas réels, encadrés par des experts.</li>
                    <li className="flex gap-2"><span className={t.check}>•</span>Un plan d&apos;action personnalisé pour déployer les acquis dans votre activité.</li>
                  </ul>
                </>
              )}

              {selected.modules && (
                <>
                  {heading("📚", "Programme du bootcamp")}
                  {selected.pedagogy && (
                    <p className={`mt-1 text-xs ${t.small}`}>
                      Approche pédagogique : <span className={t.pedagogy}>{selected.pedagogy}</span>
                    </p>
                  )}
                  <ol className={`mt-2 space-y-1.5 text-sm ${t.body}`}>
                    {selected.modules.map((m, i) => (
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

              <div className="mt-5 flex gap-2">
                <Link
                  href={inscriptionHref(selected)}
                  className={`flex-1 rounded-full px-6 py-3 text-center text-sm font-bold transition-colors ${t.btnPrimary}`}
                >
                  Demande d&apos;inscription
                </Link>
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
