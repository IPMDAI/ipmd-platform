"use client";

import { useState, type FormEvent } from "react";
import { submitEventRegistration } from "@/lib/public-event-registration";
import { PRIVACY_URL } from "@/data/inscription-consents";
import { ActionButton } from "@/components/ui/Button";
import { Field, inputBase } from "./FormField";
import { PhoneField } from "./PhoneField";
import type { FormResult } from "@/types";

/**
 * Inscription à un ÉVÉNEMENT (Apéro Digital, masterclass, webinaire, afterwork…).
 * Distinct du formulaire des Bootcamps : pas de formation, de session, de documents
 * ni de conditions de formation. L'événement est fixé ; le serveur revérifie qu'il
 * appartient à l'univers et que ses inscriptions sont ouvertes.
 */
export function EventInscriptionForm({
  universeId,
  eventId,
  askOrganization,
}: {
  universeId: string;
  eventId: string;
  /** Champ « Entreprise / organisation » (UltraBoost, UltraExecutive). */
  askOrganization?: boolean;
}) {
  const [state, setState] = useState<FormResult | null>(null);
  const [pending, setPending] = useState(false);
  // Heure d'affichage du formulaire (anti-robots : envoi trop rapide refusé côté serveur).
  const [startedAt] = useState(() => Date.now());

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState(null);
    setPending(true);
    try {
      const res = await submitEventRegistration(null, new FormData(form));
      setState(res);
      if (res.ok) form.reset();
    } catch {
      setState({ ok: false, message: "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez." });
    } finally {
      setPending(false);
    }
  }

  if (state?.ok) {
    return (
      <div role="status" className="rounded-2xl bg-white p-6 text-center ring-1 ring-green-700/30">
        <p className="text-lg font-extrabold text-green-800">Inscription enregistrée</p>
        <p className="mt-2 text-sm text-neutral-700">{state.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-4 rounded-2xl bg-white p-4 ring-1 ring-neutral-200 sm:p-6">
      <input type="hidden" name="universe" value={universeId} />
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {/* Champ piège invisible : laissé vide par les humains, rempli par les robots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Site web
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <Field label="Civilité" htmlFor="civility" required>
        <select id="civility" name="civility" required defaultValue="" className={inputBase}>
          <option value="" disabled>Choisir…</option>
          <option value="M.">M.</option>
          <option value="Mme">Mme</option>
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom" htmlFor="lastName" required>
          <input id="lastName" name="lastName" type="text" required autoComplete="family-name" placeholder="Votre nom" className={inputBase} />
        </Field>
        <Field label="Prénoms" htmlFor="firstName" required>
          <input id="firstName" name="firstName" type="text" required autoComplete="given-name" placeholder="Vos prénoms" className={inputBase} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" required>
          <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="vous@email.com" className={inputBase} />
        </Field>
        <Field label="Téléphone / WhatsApp" htmlFor="phone" required>
          <PhoneField id="phone" name="phone" required />
        </Field>
      </div>
      {askOrganization && (
        <Field label="Entreprise / organisation (facultatif)" htmlFor="organization">
          <input id="organization" name="organization" type="text" autoComplete="organization" className={inputBase} />
        </Field>
      )}
      <Field label="Message (facultatif)" htmlFor="message">
        <textarea id="message" name="message" rows={3} placeholder="Une question, une attente particulière…" className={inputBase} />
      </Field>

      <div className="space-y-1">
        <label className="flex cursor-pointer items-start gap-3 px-1 py-1 text-sm leading-snug text-black/75">
          <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ipmd-red" />
          <span>
            J&apos;accepte les conditions de participation : inscription nominative, places limitées, l&apos;IPMD
            peut confirmer, reporter ou annuler l&apos;événement et me transmettre les informations pratiques.
            <span className="ml-0.5 text-ipmd-red">*</span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 px-1 py-1 text-sm leading-snug text-black/75">
          <input type="checkbox" name="acceptPrivacy" required className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ipmd-red" />
          <span>
            J&apos;ai pris connaissance de la{" "}
            <a href={PRIVACY_URL} target="_blank" rel="noopener" className="font-semibold text-ipmd-red underline underline-offset-2">
              politique de confidentialité
            </a>{" "}
            de l&apos;IPMD.<span className="ml-0.5 text-ipmd-red">*</span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 px-1 py-1 text-sm leading-snug text-black/75">
          <input type="checkbox" name="marketingOptIn" className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ipmd-red" />
          <span>Je souhaite être informé(e) des prochains événements et formations de l&apos;IPMD.</span>
        </label>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        <ActionButton type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Envoi en cours…" : "Confirmer mon inscription"}
        </ActionButton>
        {state && !state.ok && (
          <p
            role="alert"
            className={`rounded-xl px-3 py-2 text-sm font-medium ring-1 ${
              state.code === "duplicate" ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-ipmd-red/5 text-ipmd-red ring-ipmd-red/20"
            }`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
