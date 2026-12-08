"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { submitBootcampInscription } from "@/lib/actions";
import { createUploadTicket } from "@/lib/upload-actions";
import { createClient } from "@/lib/supabase/client";
import { FORMATION_MODES } from "@/lib/academic";
import { PRIVACY_URL, TERMS_URL } from "@/data/inscription-consents";
import { LineIcon, type IconName } from "@/components/ultraboost/LineIcon";
import { ActionButton } from "@/components/ui/Button";
import { Field, inputBase } from "./FormField";
import { PhoneField } from "./PhoneField";
import type { FormResult } from "@/types";

const MAX_FILE = 8 * 1024 * 1024;

/** Formation proposée dans le formulaire (données publiques de la session). */
export type FormationOption = {
  id: string;
  title: string;
  format?: string;
  certificate?: string;
  date: string;
  volume?: string;
  location: string;
  price: string;
  slots: string[];
  slotsLabel?: string;
};

const fileInput =
  "block w-full cursor-pointer rounded-xl border border-dashed border-black/20 bg-white px-3 py-2.5 text-sm text-black/55 transition-colors hover:border-ipmd-red/50 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-ipmd-black";

/** Uploade un fichier vers Storage (navigateur). Renvoie le chemin ou null. */
async function uploadDoc(
  supabase: NonNullable<ReturnType<typeof createClient>>,
  folder: string,
  key: string,
  file: File | undefined | null
): Promise<string | null> {
  if (!file || file.size === 0 || file.size > MAX_FILE) return null;
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${key}.${ext}`;
  const token = await createUploadTicket(path);
  if (!token) return null;
  const { error } = await supabase.storage
    .from("candidature-docs")
    .uploadToSignedUrl(path, token, file, { upsert: true });
  return error ? null : path;
}

function Block({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200 sm:p-6">
      <h2 className="flex items-center gap-2.5 text-base font-extrabold tracking-tight text-ipmd-black">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ipmd-red text-xs font-bold text-white">
          {n}
        </span>
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Info({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  if (!value) return null;
  return (
    <li className="flex gap-2">
      <LineIcon name={icon} className="mt-0.5 h-4 w-4 shrink-0 text-ipmd-red" />
      <span>
        <span className="text-neutral-500">{label} : </span>
        <span className="font-semibold text-ipmd-black">{value}</span>
      </span>
    </li>
  );
}

function Check({
  name,
  required,
  children,
}: {
  name: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl px-1 py-1 text-sm leading-snug text-black/75">
      <input
        type="checkbox"
        name={name}
        required={required}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-neutral-300 accent-ipmd-red"
      />
      <span>
        {children}
        {required && <span className="ml-0.5 text-ipmd-red">*</span>}
      </span>
    </label>
  );
}

export function BootcampInscriptionForm({
  universeId,
  universeName,
  universeTarget,
  options,
  lockedId,
}: {
  universeId: string;
  universeName: string;
  universeTarget?: string;
  /** Formations publiées de l'univers (seules proposées). */
  options: FormationOption[];
  /** Formation fixée (arrivée depuis « Demande d'inscription » d'une formation). */
  lockedId?: string;
}) {
  const [state, setState] = useState<FormResult | null>(null);
  const [pending, setPending] = useState(false);
  const [selectedId, setSelectedId] = useState(lockedId ?? "");
  const formation = options.find((o) => o.id === selectedId);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState(null);
    const q = (sel: string) =>
      (form.querySelector(sel) as HTMLInputElement | null)?.files?.[0] ?? null;

    for (const f of [q("#docCv"), q("#docId")]) {
      if (f && f.size > MAX_FILE) {
        setState({ ok: false, message: "Un fichier dépasse 8 Mo. Choisissez un fichier plus léger ou envoyez la demande sans lui." });
        return;
      }
    }

    setPending(true);
    try {
      const fd = new FormData(form);
      fd.delete("docCv");
      fd.delete("docId");
      // Pièces facultatives : envoyées seulement si le candidat en a choisi.
      if (q("#docCv") || q("#docId")) {
        const supabase = createClient();
        if (supabase) {
          const folder = crypto.randomUUID();
          const [cv, idf] = await Promise.all([
            uploadDoc(supabase, folder, "cv", q("#docCv")),
            uploadDoc(supabase, folder, "piece-identite", q("#docId")),
          ]);
          if (cv) fd.set("docCvPath", cv);
          if (idf) fd.set("docIdPath", idf);
        }
      }
      const res = await submitBootcampInscription(null, fd);
      setState(res);
      if (res.ok) {
        form.reset();
        setSelectedId(lockedId ?? "");
      }
    } catch {
      setState({ ok: false, message: "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez." });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="universe" value={universeId} />

        <Block n={1} title="Formation">
          {/* Programme : fixé par l'univers, visible mais non modifiable */}
          <div>
            <p className="mb-1.5 text-sm font-semibold text-ipmd-black">Programme</p>
            <p className="rounded-xl bg-neutral-50 px-4 py-3 text-sm font-semibold text-ipmd-black ring-1 ring-neutral-200">
              {universeName}
              {universeTarget && <span className="font-normal text-black/50"> — {universeTarget}</span>}
            </p>
          </div>

          {lockedId && formation ? (
            <input type="hidden" name="bootcampId" value={formation.id} />
          ) : (
            <Field label="Formation souhaitée" htmlFor="bootcampId" required>
              <select
                id="bootcampId"
                name="bootcampId"
                required
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className={inputBase}
              >
                <option value="">— Choisir une formation —</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                    {o.format ? ` · ${o.format}` : ""} · {o.date}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {formation && (
            <div className="rounded-xl bg-neutral-50 p-4 ring-1 ring-neutral-200">
              <p className="text-[15px] font-extrabold leading-snug text-ipmd-red">{formation.title}</p>
              <ul className="mt-2.5 space-y-1.5 text-[13px]">
                <Info icon="graduation" label="Certification" value={formation.certificate} />
                <Info icon="calendar" label="Dates" value={formation.date} />
                <Info icon="timer" label="Volume horaire" value={formation.volume} />
                <Info icon="pin" label="Lieu" value={formation.location} />
                <Info icon="wallet" label="Frais de participation" value={formation.price} />
              </ul>
            </div>
          )}

          {/* Session : uniquement celles de la formation choisie */}
          {formation && formation.slots.length > 1 && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ipmd-black">
                Session<span className="ml-0.5 text-ipmd-red">*</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {formation.slots.map((sl) => (
                  <label
                    key={sl}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-ipmd-black ring-1 ring-neutral-200 has-[:checked]:bg-ipmd-red/5 has-[:checked]:ring-ipmd-red"
                  >
                    <input type="radio" name="session" value={sl} required className="h-4 w-4 accent-ipmd-red" />
                    {sl}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {formation && formation.slots.length === 1 && (
            <>
              <input type="hidden" name="session" value={formation.slots[0]} />
              <p className="text-sm text-black/65">
                Session : <strong className="text-ipmd-black">{formation.slots[0]}</strong>
              </p>
            </>
          )}

          <Field label="Mode souhaité (facultatif)" htmlFor="mode">
            <select id="mode" name="mode" defaultValue="" className={inputBase}>
              <option value="">— Indifférent —</option>
              {FORMATION_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
        </Block>

        <Block n={2} title="Vos coordonnées">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nom" htmlFor="lastName" required>
              <input id="lastName" name="lastName" type="text" required autoComplete="family-name" placeholder="Votre nom" className={inputBase} />
            </Field>
            <Field label="Prénoms" htmlFor="firstName" required>
              <input id="firstName" name="firstName" type="text" required autoComplete="given-name" placeholder="Vos prénoms" className={inputBase} />
            </Field>
          </div>
          <Field label="Email" htmlFor="email" required>
            <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="vous@email.com" className={inputBase} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Téléphone" htmlFor="phone" required>
              <PhoneField id="phone" name="phone" required />
            </Field>
            <Field label="WhatsApp (facultatif)" htmlFor="whatsapp">
              <PhoneField id="whatsapp" name="whatsapp" />
            </Field>
          </div>
          <Field label="Message (facultatif)" htmlFor="message">
            <textarea id="message" name="message" rows={3} placeholder="Parlez-nous de votre objectif…" className={inputBase} />
          </Field>
        </Block>

        <Block n={3} title="Documents (facultatifs)">
          <p className="-mt-1 text-xs leading-relaxed text-black/55">
            Vous pouvez envoyer votre demande sans document. Les justificatifs nécessaires pourront vous être
            demandés lors de l&apos;admission définitive.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="CV" htmlFor="docCv">
              <input id="docCv" name="docCv" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className={fileInput} />
            </Field>
            <Field label="Pièce d'identité ou passeport" htmlFor="docId">
              <input id="docId" name="docId" type="file" accept=".pdf,.jpg,.jpeg,.png" className={fileInput} />
            </Field>
          </div>
          <p className="text-xs text-black/45">PDF, JPG ou PNG (CV : Word accepté) · 8 Mo max par fichier.</p>
        </Block>

        <Block n={4} title="Validation">
          <div className="space-y-1">
            <Check name="acceptTerms" required>
              J&apos;ai lu et j&apos;accepte les{" "}
              <a href={TERMS_URL} target="_blank" rel="noopener" className="font-semibold text-ipmd-red underline underline-offset-2">
                conditions générales d&apos;inscription et de formation
              </a>{" "}
              de l&apos;IPMD.
            </Check>
            <Check name="acceptPrivacy" required>
              J&apos;ai pris connaissance de la{" "}
              <a href={PRIVACY_URL} target="_blank" rel="noopener" className="font-semibold text-ipmd-red underline underline-offset-2">
                politique de confidentialité et de traitement des données personnelles
              </a>{" "}
              de l&apos;IPMD.
            </Check>
            <Check name="marketingOptIn">
              Je souhaite recevoir les informations relatives aux prochaines formations et activités de l&apos;IPMD.
            </Check>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <ActionButton type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
              {pending ? "Envoi en cours…" : "Envoyer ma demande"}
            </ActionButton>
            {state && !state.ok && (
              <p
                role="alert"
                className={`rounded-xl px-3 py-2 text-sm font-medium ring-1 ${
                  state.code === "duplicate"
                    ? "bg-amber-50 text-amber-800 ring-amber-200"
                    : "bg-ipmd-red/5 text-ipmd-red ring-ipmd-red/20"
                }`}
              >
                {state.message}
              </p>
            )}
          </div>
        </Block>
      </form>

      {state?.ok && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ipmd-red/10 text-ipmd-red">
              <LineIcon name="check" className="h-6 w-6" />
            </span>
            <h3 className="mt-3 text-xl font-extrabold text-ipmd-black">Demande envoyée</h3>
            <p className="mt-2 text-sm leading-relaxed text-black/70">{state.message}</p>
            <a
              href={`/${universeId}`}
              className="mt-6 inline-block rounded-full bg-ipmd-red px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Retour aux Bootcamps
            </a>
          </div>
        </div>
      )}
    </>
  );
}
