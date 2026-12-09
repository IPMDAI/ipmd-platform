-- Inscriptions PUBLIQUES aux événements des univers Bootcamps
-- (Apéro Digital & E-Business, masterclass, webinaires, afterworks…).
-- Distinct de inscription_requests (Bootcamps) et de event_rsvps (Vie IPMD, comptes connectés).
-- ADDITIF UNIQUEMENT : 2 nouvelles tables + 1 fonction + 1 trigger sur la nouvelle table.
-- Aucune table, donnée, policy ou fonction existante n'est modifiée ni supprimée.

-- 1) Ouvertures d'inscription : un événement n'accepte des inscriptions QUE s'il figure ici.
--    Vide à la création → aucune inscription possible, même en appelant l'API directement.
create table if not exists public.event_registration_openings (
  event_id text primary key,
  universe text not null check (universe in ('ultrajobs','ultraboost','ultraexecutive','seniorshub')),
  capacity int check (capacity is null or capacity > 0),   -- places disponibles (null = non limité)
  closes_at timestamptz,                                    -- fermeture automatique (facultatif)
  created_at timestamptz not null default now()
);
alter table public.event_registration_openings enable row level security;
-- Aucune lecture publique ; seuls les admins gèrent les ouvertures.
drop policy if exists "Admins manage event openings" on public.event_registration_openings;
create policy "Admins manage event openings"
  on public.event_registration_openings for all
  to authenticated
  using (public.current_user_role() in ('super_admin', 'admin'))
  with check (public.current_user_role() in ('super_admin', 'admin'));

-- 2) Inscriptions.
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  universe text not null check (universe in ('ultrajobs','ultraboost','ultraexecutive','seniorshub')),
  event_id text not null check (char_length(event_id) between 3 and 120),
  event_title text not null check (char_length(event_title) <= 300),
  event_kind text not null check (event_kind in ('agenda','webinaire','hub')),
  civility text not null check (civility in ('M.','Mme')),
  last_name text not null check (char_length(last_name) between 1 and 120),
  first_names text not null check (char_length(first_names) between 1 and 160),
  email text not null check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone text not null check (char_length(phone) between 6 and 30),
  organization text check (organization is null or char_length(organization) <= 200),
  message text check (message is null or char_length(message) <= 2000),
  terms_version text not null,
  terms_accepted_at timestamptz not null,
  privacy_version text not null,
  privacy_accepted_at timestamptz not null,
  marketing_opt_in boolean not null default false,
  status text not null default 'inscrit'
    check (status in ('inscrit','confirme','present','absent','annule'))
);

-- Doublons : une seule inscription par événement, par email ET par téléphone.
create unique index if not exists event_registrations_event_email_uniq
  on public.event_registrations (event_id, lower(email));
create unique index if not exists event_registrations_event_phone_uniq
  on public.event_registrations (event_id, regexp_replace(phone, '\D', '', 'g'));
create index if not exists event_registrations_event_idx on public.event_registrations (event_id);
create index if not exists event_registrations_created_idx on public.event_registrations (created_at);

-- 3) Garde-fous à l'insertion (fraude, spam, capacité) — s'appliquent aussi aux appels API directs.
create or replace function public.event_registrations_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.event_registration_openings%rowtype;
  n int;
begin
  -- Valeurs imposées : rien ne peut être forcé par le client.
  new.id := gen_random_uuid();
  new.created_at := now();
  new.status := 'inscrit';
  new.email := lower(trim(new.email));

  -- L'événement doit être ouvert, dans le bon univers, et non clos.
  select * into o from public.event_registration_openings where event_id = new.event_id;
  if not found or o.universe <> new.universe or (o.closes_at is not null and now() >= o.closes_at) then
    raise exception 'EVENT_CLOSED' using errcode = 'P0001';
  end if;

  -- Capacité : places restantes (les annulations libèrent la place).
  if o.capacity is not null then
    select count(*) into n from public.event_registrations
      where event_id = new.event_id and status <> 'annule';
    if n >= o.capacity then
      raise exception 'EVENT_FULL' using errcode = 'P0001';
    end if;
  end if;

  -- Anti-spam : au plus 5 inscriptions par heure pour un même email ou téléphone,
  -- et au plus 60 inscriptions par minute au total.
  select count(*) into n from public.event_registrations
    where created_at > now() - interval '1 hour'
      and (lower(email) = new.email
           or regexp_replace(phone, '\D', '', 'g') = regexp_replace(new.phone, '\D', '', 'g'));
  if n >= 5 then
    raise exception 'RATE_LIMIT' using errcode = 'P0001';
  end if;
  select count(*) into n from public.event_registrations where created_at > now() - interval '1 minute';
  if n >= 60 then
    raise exception 'RATE_LIMIT' using errcode = 'P0001';
  end if;

  return new;
end;
$$;
revoke all on function public.event_registrations_guard() from public, anon, authenticated;

drop trigger if exists event_registrations_guard on public.event_registrations;
create trigger event_registrations_guard
  before insert on public.event_registrations
  for each row execute function public.event_registrations_guard();

-- 4) RLS : le public peut uniquement S'INSCRIRE (jamais lire, modifier ni supprimer).
alter table public.event_registrations enable row level security;

drop policy if exists "Public can register to events" on public.event_registrations;
create policy "Public can register to events"
  on public.event_registrations for insert
  to anon, authenticated
  with check (status = 'inscrit');

drop policy if exists "Admins read event registrations" on public.event_registrations;
create policy "Admins read event registrations"
  on public.event_registrations for select
  to authenticated
  using (public.current_user_role() in ('super_admin', 'admin'));

drop policy if exists "Admins update event registrations" on public.event_registrations;
create policy "Admins update event registrations"
  on public.event_registrations for update
  to authenticated
  using (public.current_user_role() in ('super_admin', 'admin'))
  with check (public.current_user_role() in ('super_admin', 'admin'));

-- Pas de DELETE pour personne via l'API (conservation de l'historique ; annulation = statut).
revoke delete, truncate on public.event_registrations from anon, authenticated;
revoke update on public.event_registrations from anon;
revoke delete, truncate, update on public.event_registration_openings from anon;

comment on table public.event_registrations is 'Inscriptions publiques aux événements des univers Bootcamps (sans certification). Données personnelles : lecture admin uniquement.';
comment on table public.event_registration_openings is 'Événements dont les inscriptions sont ouvertes (vide = aucune inscription possible).';
