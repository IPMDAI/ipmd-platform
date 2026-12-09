"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { buildRows, emailDocument, emailLayout, escapeHtml, sendEmailTo, sendNotification } from "@/lib/email";
import { universes } from "@/data/universes";
import { isRegistrationOpen } from "@/data/content-status";
import { ACCESS_LABEL, getEventById } from "@/data/events-2027";
import { EVENT_TERMS_VERSION, PRIVACY_VERSION } from "@/data/inscription-consents";
import type { FormResult } from "@/types";

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, 2000) : "";
}

/**
 * Inscription à un événement (table event_registrations, distincte des inscriptions
 * Bootcamps). Tout est revérifié ici : l'événement existe dans CET univers et son
 * statut est « inscriptions_ouvertes » ; consentement confidentialité obligatoire.
 */
export async function submitEventRegistration(_prev: FormResult | null, fd: FormData): Promise<FormResult> {
  const universe = str(fd, "universe");
  const eventId = str(fd, "eventId");
  const civility = str(fd, "civility");
  const lastName = str(fd, "lastName");
  const firstNames = str(fd, "firstName");
  const email = str(fd, "email").toLowerCase();
  const phone = str(fd, "phone");

  // Anti-robots : champ piège invisible rempli, ou formulaire envoyé en moins de 3 s.
  // Réponse neutre (aucune indication utile à un robot), rien n'est enregistré.
  const startedAt = Number(str(fd, "startedAt"));
  if (str(fd, "website") || !startedAt || Date.now() - startedAt < 3000) {
    return { ok: false, message: "La demande n'a pas pu être vérifiée. Merci de réessayer dans quelques secondes." };
  }

  const event = getEventById(universe, eventId);
  if (!event || !isRegistrationOpen(event.status)) {
    return { ok: false, message: "Les inscriptions à cet événement ne sont pas ouvertes." };
  }
  if (!["M.", "Mme"].includes(civility) || !lastName || !firstNames || !email || !phone) {
    return { ok: false, message: "Merci de renseigner votre civilité, vos nom, prénoms, email et téléphone." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "L'adresse email semble invalide." };
  }
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) {
    return { ok: false, message: "Le numéro de téléphone semble invalide." };
  }
  if (str(fd, "acceptTerms") !== "on") {
    return { ok: false, message: "Merci d'accepter les conditions de participation." };
  }
  if (str(fd, "acceptPrivacy") !== "on") {
    return { ok: false, message: "Merci de prendre connaissance de la politique de confidentialité." };
  }

  const done = `Merci, votre inscription à « ${event.title} » est enregistrée. Vous recevrez les informations pratiques avant l'événement.`;
  if (!isSupabaseConfigured) return { ok: true, message: `${done} (mode démo)` };
  const supabase = await createClient();
  if (!supabase) return { ok: false, message: "Service indisponible. Réessayez plus tard." };

  const now = new Date().toISOString();
  const row = {
    universe,
    event_id: event.id,
    event_title: event.title,
    event_kind: event.kind,
    civility,
    last_name: lastName,
    first_names: firstNames,
    email,
    phone,
    organization: str(fd, "organization") || null,
    message: str(fd, "message") || null,
    terms_version: EVENT_TERMS_VERSION,
    terms_accepted_at: now,
    privacy_version: PRIVACY_VERSION,
    privacy_accepted_at: now,
    marketing_opt_in: str(fd, "marketingOptIn") === "on",
  };
  const { error } = await supabase.from("event_registrations").insert(row);
  if (error) {
    // 23505 = déjà inscrit (même événement, même email).
    if (error.code === "23505") {
      return { ok: false, code: "duplicate", message: "Vous êtes déjà inscrit(e) à cet événement (même email ou même téléphone)." };
    }
    if (error.message?.includes("EVENT_FULL")) {
      return { ok: false, message: "Cet événement est complet." };
    }
    if (error.message?.includes("EVENT_CLOSED")) {
      return { ok: false, message: "Les inscriptions à cet événement ne sont pas ouvertes." };
    }
    if (error.message?.includes("RATE_LIMIT")) {
      return { ok: false, message: "Trop de demandes en peu de temps. Merci de réessayer plus tard." };
    }
    return { ok: false, message: "Une erreur est survenue. Merci de réessayer." };
  }

  const universeName = universes.find((u) => u.id === universe)?.name ?? universe;
  await sendNotification(
    `Inscription événement ${universeName} — ${lastName} ${firstNames}`,
    emailLayout(
      "Nouvelle inscription — Événement",
      buildRows([
        ["Événement", event.title],
        ["Type", event.type],
        ["Univers", universeName],
        ["Date", event.date ?? `${event.month ?? ""} 2027 (date à confirmer)`],
        ["Horaire", event.time ?? null],
        ["Lieu", event.place ?? null],
        ["Accès", ACCESS_LABEL[event.access]],
        ["Civilité", civility],
        ["Nom", lastName],
        ["Prénoms", firstNames],
        ["Email", email],
        ["Téléphone", phone],
        ["Organisation", row.organization],
        ["Message", row.message],
        ["Conditions acceptées", `${EVENT_TERMS_VERSION} — ${now}`],
        ["Confidentialité acceptée", `${PRIVACY_VERSION} — ${now}`],
        ["Informations futures", row.marketing_opt_in ? "Oui" : "Non"],
      ]),
    ),
    email,
  );

  // Confirmation au participant (best-effort, ne bloque pas l'inscription).
  const infos = [
    ["Événement", event.title],
    ["Date", event.date ?? `${event.month ?? ""} 2027 (date communiquée prochainement)`],
    ["Horaire", event.time ?? null],
    ["Lieu", event.place ?? null],
  ] as Array<[string, string | null]>;
  await sendEmailTo(
    [email],
    `Inscription confirmée — ${event.title}`,
    emailDocument(
      "Votre inscription est enregistrée",
      `<p style="margin:0 0 12px;color:#374151">${escapeHtml(civility)} ${escapeHtml(lastName)}, merci pour votre inscription à l'événement ${escapeHtml(universeName)} :</p>` +
        buildRows(infos) +
        `<p style="margin:16px 0 0;color:#374151">Les informations pratiques vous seront communiquées avant l'événement. Pour toute question, répondez simplement à cet email.</p>`,
    ),
  );

  return { ok: true, message: done };
}
