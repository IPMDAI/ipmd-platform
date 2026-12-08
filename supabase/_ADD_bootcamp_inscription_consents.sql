-- Demande d'inscription Bootcamps : formation/session choisies + traçabilité des consentements.
-- Additif uniquement (colonnes nullables / défaut), aucune donnée existante modifiée.
alter table public.inscription_requests
  add column if not exists bootcamp_id text,
  add column if not exists bootcamp_session text,
  add column if not exists terms_version text,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists privacy_version text,
  add column if not exists privacy_accepted_at timestamptz,
  add column if not exists marketing_opt_in boolean not null default false;

comment on column public.inscription_requests.bootcamp_id is 'Id de la session Bootcamp (src/data/upcoming-bootcamps.ts), vérifié côté serveur';
comment on column public.inscription_requests.terms_version is 'Version des conditions d''inscription acceptées (ex. bootcamp-2026-2027)';
comment on column public.inscription_requests.privacy_version is 'Version de la politique de confidentialité acceptée';
comment on column public.inscription_requests.marketing_opt_in is 'Accord facultatif pour recevoir les informations sur les prochaines formations';
