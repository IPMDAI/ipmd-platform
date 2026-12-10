-- ════════════════════════════════════════════════════════════════════════════
-- ⚠️ DÉJÀ APPLIQUÉE EN PRODUCTION le 2026-12-10 (projet bwgrktasoxhwpjmetuko).
--    NE PAS REJOUER. Ce fichier est conservé pour la traçabilité.
--    Contrôle de cohérence (lecture seule) : _SECU_2026-12-10_verification.sql
--    Sauvegarde prise juste avant : C:\IPMD-sauvegardes\2026-12-10_avant-correction-acces-anonymes
--    Le garde-fou ci-dessous arrête l'exécution si la migration est déjà en place.
-- ════════════════════════════════════════════════════════════════════════════
do $garde$ begin
  if (select relrowsecurity from pg_class where oid = 'public.unites_enseignement'::regclass) then
    raise exception 'Migration _SECU_2026-12-10 déjà appliquée : ne pas la rejouer.';
  end if;
end $garde$;

begin;

-- 1. UE et configuration d'année : lecture réservée aux comptes connectés, aucune écriture par l'API
alter table public.unites_enseignement  enable row level security;
alter table public.academic_year_config enable row level security;
revoke all on table public.unites_enseignement, public.academic_year_config from anon;
revoke insert, update, delete, truncate, references, trigger
  on table public.unites_enseignement, public.academic_year_config from authenticated;
grant select on table public.unites_enseignement, public.academic_year_config to authenticated;
create policy "UE lecture comptes connectés" on public.unites_enseignement
  for select to authenticated using (true);
create policy "Config année lecture comptes connectés" on public.academic_year_config
  for select to authenticated using (true);

-- 2. former_auth_status : renvoyait l'email d'un compte à quiconque (même anonyme) → super_admin uniquement
create or replace function public.former_auth_status(p_ids uuid[])
 returns table(id uuid, has_identity boolean, auth_email text, email_confirmed boolean)
 language sql stable security definer
 set search_path to 'public', 'auth'
as $function$
  select u.id,
         exists (select 1 from auth.identities i where i.user_id = u.id) as has_identity,
         u.email as auth_email,
         u.email_confirmed_at is not null as email_confirmed
  from auth.users u
  where u.id = any (p_ids)
    and public.current_user_role() = 'super_admin'::public.user_role;
$function$;
revoke all on function public.former_auth_status(uuid[]) from public, anon;
grant execute on function public.former_auth_status(uuid[]) to authenticated;

-- 3. Nom public d'un auteur (learn) : comptes connectés seulement
revoke all on function public.learn_public_name(uuid) from public, anon;
grant execute on function public.learn_public_name(uuid) to authenticated;

-- 4. Gamification : appelée uniquement par le déclencheur (SECURITY DEFINER) → plus d'appel direct
revoke all on function public.learn_award_badge(uuid, text, boolean) from public, anon, authenticated;
revoke all on function public.learn_sync_gamification(uuid, uuid) from public, anon, authenticated;

-- 5. Stockage : les fichiers publics restent servis par leur lien, mais plus listables par n'importe qui
drop policy "Avatars public read" on storage.objects;
create policy "Avatars lecture propriétaire" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy "Partner logos public read" on storage.objects;
create policy "Logos partenaires lecture équipe" on storage.objects for select to authenticated
  using (bucket_id = 'partner-logos' and public.current_user_role() = any (array['super_admin','admin']::public.user_role[]));
drop policy "Public read supports files" on storage.objects;
create policy "Supports lecture équipe" on storage.objects for select to authenticated
  using (bucket_id = 'module-supports' and public.current_user_role() = any (array['super_admin','admin','pedagogie','directeur_etudes','enseignant']::public.user_role[]));

-- 6. Dépôts anonymes de candidature : plafond serveur aligné sur l'application (15 Mo)
update storage.buckets set file_size_limit = 15728640 where id = 'candidature-docs';

commit;

-- ═══ RETOUR ARRIÈRE (si besoin) ═══
-- begin;
-- drop policy "UE lecture comptes connectés" on public.unites_enseignement;
-- drop policy "Config année lecture comptes connectés" on public.academic_year_config;
-- alter table public.unites_enseignement disable row level security; alter table public.academic_year_config disable row level security;
-- grant all on table public.unites_enseignement, public.academic_year_config to anon, authenticated;
-- (former_auth_status : recréer sans la condition super_admin ; grant execute … to anon)
-- grant execute on function public.learn_public_name(uuid) to anon;
-- grant execute on function public.learn_award_badge(uuid, text, boolean), public.learn_sync_gamification(uuid, uuid) to anon, authenticated;
-- drop policy "Avatars lecture propriétaire" on storage.objects; create policy "Avatars public read" on storage.objects for select to public using (bucket_id = 'avatars');
-- drop policy "Logos partenaires lecture équipe" on storage.objects; create policy "Partner logos public read" on storage.objects for select to public using (bucket_id = 'partner-logos');
-- drop policy "Supports lecture équipe" on storage.objects; create policy "Public read supports files" on storage.objects for select to public using (bucket_id = 'module-supports');
-- update storage.buckets set file_size_limit = null where id = 'candidature-docs';
-- commit;
