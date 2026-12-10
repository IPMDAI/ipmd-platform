-- Contrôle de cohérence (LECTURE SEULE) de la migration _SECU_2026-12-10_acces_anonymes.sql.
-- Chaque colonne doit valoir true. À exécuter dans le SQL Editor ou via scripts/verif-securite.mjs.
select
  (select relrowsecurity from pg_class where oid = 'public.unites_enseignement'::regclass)            as rls_ue,
  (select relrowsecurity from pg_class where oid = 'public.academic_year_config'::regclass)           as rls_config,
  not exists (select 1 from information_schema.role_table_grants where table_schema = 'public'
              and table_name in ('unites_enseignement','academic_year_config') and grantee = 'anon')  as ue_config_sans_anon,
  not exists (select 1 from information_schema.role_table_grants where table_schema = 'public'
              and table_name in ('unites_enseignement','academic_year_config') and grantee = 'authenticated'
              and privilege_type <> 'SELECT')                                                         as ue_config_lecture_seule,
  (select count(*) = 2 from pg_policies where schemaname = 'public'
     and policyname in ('UE lecture comptes connectés','Config année lecture comptes connectés'))   as regles_ue_config,
  not has_function_privilege('anon', 'public.former_auth_status(uuid[])', 'execute')                 as former_auth_status_sans_anon,
  (select position('super_admin' in prosrc) > 0 from pg_proc where oid = 'public.former_auth_status(uuid[])'::regprocedure) as former_auth_status_super_admin,
  not has_function_privilege('anon', 'public.learn_public_name(uuid)', 'execute')                    as learn_public_name_sans_anon,
  not has_function_privilege('authenticated', 'public.learn_award_badge(uuid,text,boolean)', 'execute')
    and not has_function_privilege('anon', 'public.learn_award_badge(uuid,text,boolean)', 'execute')  as learn_award_badge_ferme,
  not has_function_privilege('authenticated', 'public.learn_sync_gamification(uuid,uuid)', 'execute')
    and not has_function_privilege('anon', 'public.learn_sync_gamification(uuid,uuid)', 'execute')    as learn_sync_gamification_ferme,
  (select count(*) = 0 from pg_policies where schemaname = 'storage'
     and policyname in ('Avatars public read','Partner logos public read','Public read supports files')) as anciennes_regles_stockage_retirees,
  (select count(*) = 3 from pg_policies where schemaname = 'storage'
     and policyname in ('Avatars lecture propriétaire','Logos partenaires lecture équipe','Supports lecture équipe')) as nouvelles_regles_stockage,
  (select file_size_limit = 15728640 from storage.buckets where id = 'candidature-docs')              as limite_candidature_15mo;
