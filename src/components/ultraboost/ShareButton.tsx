"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { WaIcon } from "@/components/layout/WhatsAppFloat";
import { LineIcon } from "./LineIcon";

type Variant = "pill" | "chip" | "row" | "outline" | "solid";

interface ShareButtonProps {
  /** Chemin public de la page (ex. /ultraboost/formations/…) : l'URL complète est calculée. */
  path: string;
  title: string;
  /** Phrase d'accroche (e-mail, partage natif). */
  text: string;
  variant?: Variant;
  className?: string;
  /** Classes du libellé « Partager » (ex. masqué sur les cartes étroites : icône seule). */
  labelClassName?: string;
}

const BTN: Record<Variant, string> = {
  // Petite pastille posée sur l'image d'une carte.
  pill: "rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-ipmd-red shadow-sm ring-1 ring-ipmd-red/20 hover:bg-white sm:text-[11px]",
  // Petit bouton discret à côté de l'intitulé d'une carte.
  chip: "rounded-full border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-700 hover:border-ipmd-red hover:text-ipmd-red",
  // Sur la ligne des boutons d'une carte (même hauteur que « Consulter le programme »).
  row: "rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-neutral-700 hover:border-ipmd-red hover:text-ipmd-red sm:text-[13px]",
  outline: "rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-neutral-800 hover:border-ipmd-red hover:text-ipmd-red",
  solid: "rounded-full border border-ipmd-red bg-white px-5 py-3 text-sm font-semibold text-ipmd-red hover:bg-ipmd-red/5",
};

function FbIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H6v4h3v9h4v-9h3l1-4h-4V9c0-.6.4-1 1-1z" />
    </svg>
  );
}

function LiIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z" />
    </svg>
  );
}

/**
 * Bouton « Partager » d'une formation : WhatsApp, Facebook, LinkedIn, e-mail,
 * copie du lien et, sur téléphone, le partage natif de l'appareil.
 */
export function ShareButton({ path, title, text, variant = "outline", className = "", labelClassName = "" }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState(path);
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    setUrl(new URL(path, window.location.origin).toString());
    setCanNative(typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const enc = encodeURIComponent;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} — ${url}`)}`, icon: <WaIcon className="h-5 w-5 text-[#25D366]" /> },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, icon: <FbIcon className="h-5 w-5 text-[#1877F2]" /> },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, icon: <LiIcon className="h-5 w-5 text-[#0A66C2]" /> },
    { label: "E-mail", href: `mailto:?subject=${enc(title)}&body=${enc(`${text}\n\n${url}`)}`, icon: <LineIcon name="mail" className="h-5 w-5 text-ipmd-red" /> },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.getElementById("share-url") as HTMLInputElement | null;
      el?.select();
      document.execCommand?.("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const native = async () => {
    try {
      await navigator.share({ title, text, url });
      setOpen(false);
    } catch {
      /* partage annulé */
    }
  };

  const item = "flex w-full items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:border-ipmd-red/40 hover:bg-neutral-50";

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label="Partager"
        title="Partager"
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${BTN[variant]} ${className}`}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        <span className={labelClassName}>Partager</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[140] flex items-end justify-center bg-neutral-900/50 sm:items-center sm:p-4"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Partager la formation"
          >
            <div
              className="w-full max-w-sm rounded-t-2xl border border-neutral-200 bg-white p-5 shadow-2xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700">Partager la formation</p>
                  <p className="mt-0.5 text-base font-extrabold leading-snug text-ipmd-red">{title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  className="shrink-0 rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 grid gap-2">
                {canNative && (
                  <button type="button" onClick={native} className={`${item} border-ipmd-red bg-ipmd-red text-white hover:bg-ipmd-red-dark`}>
                    <LineIcon name="phone" className="h-5 w-5" /> Partager via le téléphone
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {links.map((l) => (
                    <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={item}>
                      {l.icon} {l.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl bg-neutral-50 p-1.5 ring-1 ring-neutral-200">
                <input
                  id="share-url"
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 bg-transparent px-2 text-xs text-neutral-600 outline-none"
                  aria-label="Lien de la formation"
                />
                <button
                  type="button"
                  onClick={copy}
                  className="shrink-0 rounded-lg bg-ipmd-red px-3 py-2 text-xs font-bold text-white hover:bg-ipmd-red-dark"
                >
                  {copied ? "Lien copié ✓" : (
                    <span className="inline-flex items-center gap-1"><LineIcon name="link" className="h-3.5 w-3.5" /> Copier le lien</span>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
