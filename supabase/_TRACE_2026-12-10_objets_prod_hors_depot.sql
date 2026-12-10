-- ════════════════════════════════════════════════════════════════════════════
-- TRAÇABILITÉ — objets présents en PRODUCTION mais absents des fichiers SQL du dépôt
-- (appliqués directement, hors git). Reconstitués le 2026-12-10 depuis les catalogues
-- de production (lecture seule). ⚠️ DÉJÀ EN PRODUCTION : NE PAS REJOUER.
-- Sert de référence pour reconstruire une base (banc, reprise après incident).
-- Objets : payment_plans, scholarship_terms, scholarships, staff_permissions, staff_team_permissions, staff_teams, grant_scholarship, has_any_staff_permission, has_staff_permission, has_staff_permission_student, reattach_candidature_payments, resume_scholarship_term, revoke_scholarship, set_candidature_status, set_scholarship_term, startyear_of, suspend_scholarship_term
-- ════════════════════════════════════════════════════════════════════════════
do $garde$ begin
  if to_regclass('public.scholarships') is not null then
    raise exception 'Objets déjà présents : ce fichier de traçabilité ne doit pas être rejoué.';
  end if;
end $garde$;

create table public.payment_plans (academic_year text not null, plan_months integer not null, discount_rate numeric not null, label text not null, active boolean not null);

create table public.scholarship_terms (id uuid not null, scholarship_id uuid not null, academic_year text not null, mode text not null, rate numeric, amount numeric, status text not null, created_by uuid, superseded_by uuid, created_at timestamp with time zone not null);

create table public.scholarships (id uuid not null, candidature_id uuid, student_id uuid, kind text not null, plan_discount_cumulable boolean not null, start_academic_year text not null, duration_years integer not null, status text not null, reason text, granted_by uuid, revoked_at timestamp with time zone, created_at timestamp with time zone not null);

create table public.staff_permissions (permission_key text not null, label text not null, category text not null);

create table public.staff_team_permissions (team_id uuid not null, permission_key text not null);

create table public.staff_teams (id uuid not null, universe text not null, name text not null, lead_id uuid, created_at timestamp with time zone not null);

CREATE OR REPLACE FUNCTION public.grant_scholarship(p_actor uuid, p_candidature_id uuid, p_kind text, p_cumulable boolean, p_start_year text, p_duration_years integer, p_reason text, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_id uuid; v_off int;
begin
  if not exists (select 1 from public.profiles where id=p_actor and role='super_admin'::public.user_role) then
    raise exception 'NOT_SUPER_ADMIN';
  end if;
  if p_kind not in ('merite','sociale','partenaire','institutionnelle','autre') then raise exception 'BAD_KIND'; end if;
  if p_duration_years not in (1,2,3) then raise exception 'BAD_DURATION'; end if;
  v_off := public.startyear_of(p_academic_year) - public.startyear_of(p_start_year);
  if v_off < 0 or v_off >= p_duration_years then raise exception 'YEAR_OUT_OF_COVERAGE'; end if;
  insert into public.scholarships(candidature_id, kind, plan_discount_cumulable, start_academic_year, duration_years, status, reason, granted_by)
  values (p_candidature_id, p_kind, coalesce(p_cumulable,false), p_start_year, p_duration_years, 'active', p_reason, p_actor)
  returning id into v_id;
  insert into public.scholarship_terms(scholarship_id, academic_year, mode, rate, amount, status, created_by)
  values (v_id, p_academic_year, p_mode,
          case when p_mode='taux' then p_rate else null end,
          case when p_mode='montant' then p_amount else null end,
          'active', p_actor);
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.has_any_staff_permission(p_permission text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select public.current_user_role() = 'super_admin'::public.user_role
    or exists (
      select 1 from public.staff_team_members m
      join public.staff_team_permissions tp on tp.team_id = m.team_id
      where m.profile_id = auth.uid() and tp.permission_key = p_permission
    );
$function$;

CREATE OR REPLACE FUNCTION public.has_staff_permission(p_permission text, p_universe text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select
    public.current_user_role() = 'super_admin'::public.user_role
    or exists (
      select 1
      from public.staff_team_members m
      join public.staff_teams t          on t.id = m.team_id
      join public.staff_team_permissions tp on tp.team_id = t.id
      where m.profile_id = auth.uid()
        and t.universe = p_universe
        and tp.permission_key = p_permission
    );
$function$;

CREATE OR REPLACE FUNCTION public.has_staff_permission_student(p_permission text, p_student uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select public.has_staff_permission(
    p_permission,
    (select universe from public.profiles where id = p_student)
  );
$function$;

CREATE OR REPLACE FUNCTION public.reattach_candidature_payments(p_candidature uuid, p_student uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_role   public.user_role;
  v_linked uuid;
  v_count  int;
begin
  -- G1 autorisation (le flux inviteFromCandidature est super_admin ; défense en profondeur)
  v_role := public.current_user_role();
  if v_role is null or v_role not in
     ('super_admin'::public.user_role, 'admin'::public.user_role)
  then raise exception 'NON_AUTORISE'; end if;

  -- G2 le profil doit correspondre à la candidature (lien durable profiles.candidature_id)
  select candidature_id into v_linked from public.profiles where id = p_student;
  if not found then raise exception 'PROFIL_INTROUVABLE'; end if;
  if v_linked is distinct from p_candidature then
    raise exception 'PROFIL_CANDIDATURE_INCOHERENTE';
  end if;

  -- rattachement atomique idempotent (seulement les pré-inscription non rattachés)
  update public.payments
     set student_id = p_student, candidature_id = null
   where candidature_id = p_candidature and student_id is null;
  get diagnostics v_count = row_count;

  return v_count;
end;
$function$;

CREATE OR REPLACE FUNCTION public.resume_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_n int;
begin
  if not exists (select 1 from public.profiles where id=p_actor and role='super_admin'::public.user_role) then
    raise exception 'NOT_SUPER_ADMIN';
  end if;
  update public.scholarship_terms set status='active'
   where scholarship_id=p_scholarship_id and academic_year=p_academic_year and status='suspended';
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'NO_SUSPENDED_TERM'; end if;
end $function$;

CREATE OR REPLACE FUNCTION public.revoke_scholarship(p_actor uuid, p_scholarship_id uuid, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not exists (select 1 from public.profiles where id=p_actor and role='super_admin'::public.user_role) then
    raise exception 'NOT_SUPER_ADMIN';
  end if;
  update public.scholarships
     set status='revoked', revoked_at=now(),
         reason = coalesce(p_reason, reason)
   where id=p_scholarship_id and status='active';
  if not found then raise exception 'NO_ACTIVE_SCHOLARSHIP'; end if;
end $function$;

CREATE OR REPLACE FUNCTION public.set_candidature_status(p_candidature uuid, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_univ text;
begin
  select universe into v_univ from public.inscription_requests where id = p_candidature;
  if v_univ is null then raise exception 'CANDIDATURE_INTROUVABLE'; end if;
  if not public.has_staff_permission('edit_candidature_status', v_univ) then
    raise exception 'NOT_ALLOWED';
  end if;
  update public.inscription_requests set status = p_status where id = p_candidature;
end $function$;

CREATE OR REPLACE FUNCTION public.set_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_new uuid; v_old uuid; v_off int; v_start text; v_dur int; v_status text;
begin
  if not exists (select 1 from public.profiles where id=p_actor and role='super_admin'::public.user_role) then
    raise exception 'NOT_SUPER_ADMIN';
  end if;
  select start_academic_year, duration_years, status into v_start, v_dur, v_status
    from public.scholarships where id=p_scholarship_id;
  if v_start is null then raise exception 'NO_SCHOLARSHIP'; end if;
  if v_status <> 'active' then raise exception 'SCHOLARSHIP_NOT_ACTIVE'; end if;
  v_off := public.startyear_of(p_academic_year) - public.startyear_of(v_start);
  if v_off < 0 or v_off >= v_dur then raise exception 'YEAR_OUT_OF_COVERAGE'; end if;
  -- 1) supersede D'ABORD l'ancien terme courant (active|suspended) de la meme annee
  select id into v_old from public.scholarship_terms
   where scholarship_id=p_scholarship_id and academic_year=p_academic_year
     and status in ('active','suspended') limit 1;
  if v_old is not null then
    update public.scholarship_terms set status='superseded' where id=v_old;
  end if;
  -- 2) inserer le nouveau terme actif
  insert into public.scholarship_terms(scholarship_id, academic_year, mode, rate, amount, status, created_by)
  values (p_scholarship_id, p_academic_year, p_mode,
          case when p_mode='taux' then p_rate else null end,
          case when p_mode='montant' then p_amount else null end,
          'active', p_actor)
  returning id into v_new;
  -- 3) tracer le lien historique non destructif
  if v_old is not null then
    update public.scholarship_terms set superseded_by=v_new where id=v_old;
  end if;
  return v_new;
end $function$;

CREATE OR REPLACE FUNCTION public.startyear_of(p_year text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select split_part(p_year,'-',1)::int
$function$;

CREATE OR REPLACE FUNCTION public.suspend_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_n int;
begin
  if not exists (select 1 from public.profiles where id=p_actor and role='super_admin'::public.user_role) then
    raise exception 'NOT_SUPER_ADMIN';
  end if;
  update public.scholarship_terms set status='suspended'
   where scholarship_id=p_scholarship_id and academic_year=p_academic_year and status='active';
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'NO_ACTIVE_TERM'; end if;
end $function$;

alter table public.payment_plans alter column discount_rate set default 0;

alter table public.payment_plans alter column active set default true;

alter table public.scholarship_terms alter column id set default gen_random_uuid();

alter table public.scholarship_terms alter column status set default 'active'::text;

alter table public.scholarship_terms alter column created_at set default now();

alter table public.scholarships alter column id set default gen_random_uuid();

alter table public.scholarships alter column plan_discount_cumulable set default false;

alter table public.scholarships alter column status set default 'active'::text;

alter table public.scholarships alter column created_at set default now();

alter table public.staff_teams alter column id set default gen_random_uuid();

alter table public.staff_teams alter column created_at set default now();

alter table public.payment_plans add constraint payment_plans_pkey PRIMARY KEY (academic_year, plan_months);

alter table public.scholarship_terms add constraint scholarship_terms_pkey PRIMARY KEY (id);

alter table public.scholarships add constraint scholarships_pkey PRIMARY KEY (id);

alter table public.staff_permissions add constraint staff_permissions_pkey PRIMARY KEY (permission_key);

alter table public.staff_team_permissions add constraint staff_team_permissions_pkey PRIMARY KEY (team_id, permission_key);

alter table public.staff_teams add constraint staff_teams_pkey PRIMARY KEY (id);

alter table public.staff_teams add constraint staff_teams_universe_name_key UNIQUE (universe, name);

alter table public.payment_plans add constraint payment_plans_discount_rate_check CHECK (((discount_rate >= (0)::numeric) AND (discount_rate < (1)::numeric)));

alter table public.payment_plans add constraint payment_plans_plan_months_check CHECK ((plan_months = ANY (ARRAY[1, 2, 3, 6, 8, 10])));

alter table public.scholarship_terms add constraint scholarship_terms_amount_check CHECK ((amount > (0)::numeric));

alter table public.scholarship_terms add constraint scholarship_terms_mode_check CHECK ((mode = ANY (ARRAY['taux'::text, 'montant'::text])));

alter table public.scholarship_terms add constraint scholarship_terms_rate_check CHECK (((rate > (0)::numeric) AND (rate <= (1)::numeric)));

alter table public.scholarship_terms add constraint scholarship_terms_status_check CHECK ((status = ANY (ARRAY['active'::text, 'superseded'::text, 'suspended'::text])));

alter table public.scholarship_terms add constraint term_mode_value_chk CHECK ((((mode = 'taux'::text) AND (rate IS NOT NULL) AND (amount IS NULL)) OR ((mode = 'montant'::text) AND (amount IS NOT NULL) AND (rate IS NULL))));

alter table public.scholarships add constraint scholarships_duration_years_check CHECK ((duration_years = ANY (ARRAY[1, 2, 3])));

alter table public.scholarships add constraint scholarships_kind_check CHECK ((kind = ANY (ARRAY['merite'::text, 'sociale'::text, 'partenaire'::text, 'institutionnelle'::text, 'autre'::text])));

alter table public.scholarships add constraint scholarships_owner_chk CHECK (((candidature_id IS NOT NULL) OR (student_id IS NOT NULL)));

alter table public.scholarships add constraint scholarships_status_check CHECK ((status = ANY (ARRAY['active'::text, 'revoked'::text])));

alter table public.staff_teams add constraint staff_teams_name_check CHECK ((length(btrim(name)) > 0));

alter table public.scholarship_terms add constraint scholarship_terms_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

alter table public.scholarship_terms add constraint scholarship_terms_scholarship_id_fkey FOREIGN KEY (scholarship_id) REFERENCES scholarships(id) ON DELETE CASCADE;

alter table public.scholarship_terms add constraint scholarship_terms_superseded_by_fkey FOREIGN KEY (superseded_by) REFERENCES scholarship_terms(id);

alter table public.scholarships add constraint scholarships_candidature_id_fkey FOREIGN KEY (candidature_id) REFERENCES inscription_requests(id) ON DELETE CASCADE;

alter table public.scholarships add constraint scholarships_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES profiles(id);

alter table public.scholarships add constraint scholarships_student_id_fkey FOREIGN KEY (student_id) REFERENCES profiles(id) ON DELETE CASCADE;

alter table public.staff_team_permissions add constraint staff_team_permissions_permission_key_fkey FOREIGN KEY (permission_key) REFERENCES staff_permissions(permission_key) ON DELETE CASCADE;

alter table public.staff_team_permissions add constraint staff_team_permissions_team_id_fkey FOREIGN KEY (team_id) REFERENCES staff_teams(id) ON DELETE CASCADE;

alter table public.staff_teams add constraint staff_teams_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES profiles(id);

alter table public.staff_teams add constraint staff_teams_lead_is_member FOREIGN KEY (id, lead_id) REFERENCES staff_team_members(team_id, profile_id);

alter table public.staff_teams add constraint staff_teams_universe_fkey FOREIGN KEY (universe) REFERENCES universes(key);

CREATE UNIQUE INDEX scholarships_one_active_cand ON public.scholarships USING btree (candidature_id) WHERE ((status = 'active'::text) AND (candidature_id IS NOT NULL));

CREATE UNIQUE INDEX scholarships_one_active_stu ON public.scholarships USING btree (student_id) WHERE ((status = 'active'::text) AND (student_id IS NOT NULL));

CREATE UNIQUE INDEX term_one_current_per_year ON public.scholarship_terms USING btree (scholarship_id, academic_year) WHERE (status = ANY (ARRAY['active'::text, 'suspended'::text]));

alter table public.payment_plans enable row level security;

alter table public.scholarship_terms enable row level security;

alter table public.scholarships enable row level security;

alter table public.staff_permissions enable row level security;

alter table public.staff_team_permissions enable row level security;

alter table public.staff_teams enable row level security;

create policy "payment_plans admin write" on public.payment_plans as PERMISSIVE for ALL to public using ((current_user_role() = ANY (ARRAY['super_admin'::user_role, 'admin'::user_role]))) with check ((current_user_role() = ANY (ARRAY['super_admin'::user_role, 'admin'::user_role])));

create policy "payment_plans public read" on public.payment_plans as PERMISSIVE for SELECT to public using (true);

create policy "scholarship_terms super_admin manage" on public.scholarship_terms as PERMISSIVE for ALL to public using ((current_user_role() = 'super_admin'::user_role)) with check ((current_user_role() = 'super_admin'::user_role));

create policy "scholarships super_admin manage" on public.scholarships as PERMISSIVE for ALL to public using ((current_user_role() = 'super_admin'::user_role)) with check ((current_user_role() = 'super_admin'::user_role));

create policy "staff_permissions super_admin" on public.staff_permissions as PERMISSIVE for ALL to public using ((current_user_role() = 'super_admin'::user_role)) with check ((current_user_role() = 'super_admin'::user_role));

create policy "staff_team_permissions super_admin" on public.staff_team_permissions as PERMISSIVE for ALL to public using ((current_user_role() = 'super_admin'::user_role)) with check ((current_user_role() = 'super_admin'::user_role));

create policy "staff_teams super_admin" on public.staff_teams as PERMISSIVE for ALL to public using ((current_user_role() = 'super_admin'::user_role)) with check ((current_user_role() = 'super_admin'::user_role));

grant DELETE, REFERENCES, TRIGGER, MAINTAIN, INSERT, SELECT, UPDATE, TRUNCATE on public.staff_team_permissions to authenticated;

grant INSERT, MAINTAIN, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT on public.payment_plans to anon;

grant INSERT, TRUNCATE, DELETE, UPDATE, SELECT, MAINTAIN, TRIGGER, REFERENCES on public.scholarships to authenticated;

grant MAINTAIN, DELETE, UPDATE, SELECT, INSERT, TRUNCATE, REFERENCES, TRIGGER on public.scholarships to anon;

grant MAINTAIN, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.payment_plans to authenticated;

grant MAINTAIN, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER on public.scholarship_terms to anon;

grant MAINTAIN, TRIGGER, REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT, INSERT on public.scholarship_terms to authenticated;

grant REFERENCES, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, TRIGGER, MAINTAIN on public.staff_teams to authenticated;

grant REFERENCES, MAINTAIN, TRIGGER, TRUNCATE, DELETE, UPDATE, SELECT, INSERT on public.staff_permissions to authenticated;

grant REFERENCES, TRUNCATE, DELETE, UPDATE, SELECT, INSERT, MAINTAIN, TRIGGER on public.staff_permissions to service_role;

grant SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN, INSERT on public.staff_team_permissions to service_role;

grant SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN, INSERT on public.staff_teams to service_role;

grant TRIGGER, MAINTAIN, INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES on public.staff_permissions to anon;

grant TRIGGER, REFERENCES, TRUNCATE, DELETE, INSERT, SELECT, UPDATE, MAINTAIN on public.staff_team_permissions to anon;

grant TRIGGER, REFERENCES, TRUNCATE, INSERT, SELECT, UPDATE, DELETE, MAINTAIN on public.staff_teams to anon;

grant TRUNCATE, MAINTAIN, TRIGGER, REFERENCES, DELETE, UPDATE, SELECT, INSERT on public.scholarships to service_role;

grant UPDATE, SELECT, INSERT, MAINTAIN, TRIGGER, REFERENCES, TRUNCATE, DELETE on public.payment_plans to service_role;

grant UPDATE, SELECT, INSERT, TRIGGER, MAINTAIN, REFERENCES, TRUNCATE, DELETE on public.scholarship_terms to service_role;

revoke all on function public.grant_scholarship(p_actor uuid, p_candidature_id uuid, p_kind text, p_cumulable boolean, p_start_year text, p_duration_years integer, p_reason text, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric) from public, anon, authenticated;

grant execute on function public.grant_scholarship(p_actor uuid, p_candidature_id uuid, p_kind text, p_cumulable boolean, p_start_year text, p_duration_years integer, p_reason text, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric) to service_role;

revoke all on function public.has_any_staff_permission(p_permission text) from public, anon, authenticated;

grant execute on function public.has_any_staff_permission(p_permission text) to service_role;

grant execute on function public.has_any_staff_permission(p_permission text) to authenticated;

revoke all on function public.has_staff_permission(p_permission text, p_universe text) from public, anon, authenticated;

grant execute on function public.has_staff_permission(p_permission text, p_universe text) to service_role;

grant execute on function public.has_staff_permission(p_permission text, p_universe text) to authenticated;

revoke all on function public.has_staff_permission_student(p_permission text, p_student uuid) from public, anon, authenticated;

grant execute on function public.has_staff_permission_student(p_permission text, p_student uuid) to service_role;

grant execute on function public.has_staff_permission_student(p_permission text, p_student uuid) to authenticated;

revoke all on function public.reattach_candidature_payments(p_candidature uuid, p_student uuid) from public, anon, authenticated;

grant execute on function public.reattach_candidature_payments(p_candidature uuid, p_student uuid) to authenticated;

revoke all on function public.resume_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text) from public, anon, authenticated;

grant execute on function public.resume_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text) to service_role;

revoke all on function public.revoke_scholarship(p_actor uuid, p_scholarship_id uuid, p_reason text) from public, anon, authenticated;

grant execute on function public.revoke_scholarship(p_actor uuid, p_scholarship_id uuid, p_reason text) to service_role;

revoke all on function public.set_candidature_status(p_candidature uuid, p_status text) from public, anon, authenticated;

grant execute on function public.set_candidature_status(p_candidature uuid, p_status text) to service_role;

grant execute on function public.set_candidature_status(p_candidature uuid, p_status text) to authenticated;

revoke all on function public.set_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric) from public, anon, authenticated;

grant execute on function public.set_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text, p_mode text, p_rate numeric, p_amount numeric) to service_role;

revoke all on function public.startyear_of(p_year text) from public, anon, authenticated;

grant execute on function public.startyear_of(p_year text) to service_role;

revoke all on function public.suspend_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text) from public, anon, authenticated;

grant execute on function public.suspend_scholarship_term(p_actor uuid, p_scholarship_id uuid, p_academic_year text) to service_role;
