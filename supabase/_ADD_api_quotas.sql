-- ════════════════════════════════════════════════════════════════════════════
-- Quotas des API d'IA (Anthropic) — limites de débit et de consommation.
-- Compteurs par fenêtre de temps, stockés en base (fonctionne sur Vercel, où chaque
-- requête peut tourner sur une instance différente). Aucune adresse IP en clair :
-- l'application n'envoie qu'une empreinte (SHA-256 salée).
-- Accès : UNIQUEMENT le rôle service (serveur). Ni anon, ni comptes connectés.
-- Additif : nouvelle table + nouvelle fonction ; aucune donnée existante touchée.
-- ════════════════════════════════════════════════════════════════════════════
begin;

create table if not exists public.api_quota_counters (
  bucket       text        not null,
  window_start timestamptz not null,
  hits         integer     not null default 0,
  primary key (bucket, window_start)
);
alter table public.api_quota_counters enable row level security;
revoke all on table public.api_quota_counters from public, anon, authenticated;

-- Consomme 1 unité sur chaque règle (clé, fenêtre en secondes, limite).
-- Renvoie 0 si autorisé (et compte l'appel), sinon le nombre de secondes avant
-- réouverture de la fenêtre la plus contraignante (rien n'est compté).
create or replace function public.api_quota_consume(p_keys text[], p_windows integer[], p_limits integer[])
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  i int; w timestamptz; n int; wait int := 0;
begin
  if p_keys is null or cardinality(p_keys) = 0
     or cardinality(p_keys) <> cardinality(p_windows) or cardinality(p_keys) <> cardinality(p_limits) then
    raise exception 'api_quota_consume: paramètres invalides';
  end if;
  -- verrou par clé : pas de dépassement en cas d'appels simultanés
  for i in 1 .. cardinality(p_keys) loop
    perform pg_advisory_xact_lock(hashtext(p_keys[i]));
  end loop;
  for i in 1 .. cardinality(p_keys) loop
    w := to_timestamp(floor(extract(epoch from now()) / p_windows[i]) * p_windows[i]);
    select hits into n from public.api_quota_counters where bucket = p_keys[i] and window_start = w;
    if coalesce(n, 0) >= p_limits[i] then
      wait := greatest(wait, ceil(extract(epoch from (w + make_interval(secs => p_windows[i]) - now())))::int);
    end if;
  end loop;
  if wait > 0 then return wait; end if;
  for i in 1 .. cardinality(p_keys) loop
    w := to_timestamp(floor(extract(epoch from now()) / p_windows[i]) * p_windows[i]);
    insert into public.api_quota_counters as c (bucket, window_start, hits) values (p_keys[i], w, 1)
      on conflict (bucket, window_start) do update set hits = c.hits + 1;
  end loop;
  -- ménage occasionnel des fenêtres anciennes
  if random() < 0.02 then
    delete from public.api_quota_counters where window_start < now() - interval '3 days';
  end if;
  return 0;
end;
$$;
revoke all on function public.api_quota_consume(text[], integer[], integer[]) from public, anon, authenticated;
grant execute on function public.api_quota_consume(text[], integer[], integer[]) to service_role;

commit;

-- ═══ RETOUR ARRIÈRE ═══
-- drop function if exists public.api_quota_consume(text[], integer[], integer[]);
-- drop table if exists public.api_quota_counters;
