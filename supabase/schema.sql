-- ════════════════════════════════════════════════════════════════════════
--  TQI — Supabase schema
--  Paste this whole file into Supabase → SQL Editor → New query → Run.
--  Safe to run on a fresh project. Idempotent-ish: uses IF NOT EXISTS / DROP
--  POLICY IF EXISTS so you can re-run after edits.
--
--  Covers: teacher accounts (auth), assessment results & profiles,
--  portfolios + evidence, contact/enquiry submissions, school accounts,
--  and an admin/assessor dashboard role model — all with Row-Level Security.
-- ════════════════════════════════════════════════════════════════════════

-- ── Extensions ──────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- ── Enums ───────────────────────────────────────────────────────────────
do $$ begin
  create type public.app_role as enum ('teacher', 'assessor', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.career_stage as enum
    ('provisional', 'proficient', 'accomplished', 'leading', 'master');
exception when duplicate_object then null; end $$;

-- Only the upper three stages are certifiable
do $$ begin
  create type public.designation as enum ('accomplished', 'leading', 'master');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.evidence_type as enum
    ('lesson_plan', 'observation', 'student_work', 'dialogue',
     'cpd', 'leadership', 'peer', 'case_study');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.portfolio_status as enum
    ('draft', 'submitted', 'under_review', 'returned', 'certified', 'expired');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.certification_status as enum
    ('not_started', 'in_progress', 'submitted', 'assessing',
     'awarded', 'declined', 'renewing');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.submission_type as enum
    ('general', 'school_enquiry', 'licensing', 'support', 'media');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lang as enum ('en', 'ru', 'kk');
exception when duplicate_object then null; end $$;

-- ── Shared trigger: keep updated_at fresh ────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ════════════════════════════════════════════════════════════════════════
--  ROLES  (separate table + SECURITY DEFINER check — the recommended
--  Supabase pattern; prevents privilege escalation and RLS recursion)
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role    public.app_role not null,
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;

-- Does the given user hold the given role? Runs as definer so RLS policies
-- can call it without recursing into user_roles' own policies.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'admin');
$$;

create or replace function public.is_staff()  -- admin OR assessor
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'admin')
      or public.has_role(auth.uid(), 'assessor');
$$;

-- Users may read their own roles; only admins manage roles.
drop policy if exists "read own roles"   on public.user_roles;
drop policy if exists "admin manage roles" on public.user_roles;
create policy "read own roles" on public.user_roles
  for select using (user_id = auth.uid() or public.is_admin());
create policy "admin manage roles" on public.user_roles
  for all using (public.is_admin()) with check (public.is_admin());

-- ════════════════════════════════════════════════════════════════════════
--  PROFILES  (1:1 with auth.users — the teacher record)
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  subject       text,
  school_id     uuid,                       -- FK added after schools exists
  stage         public.career_stage,
  preferred_lang public.lang not null default 'en',
  is_premium    boolean not null default false,
  bio           text,
  avatar_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.profiles enable row level security;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a profile (and default 'teacher' role) on signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'teacher')
  on conflict do nothing;

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop policy if exists "read own or staff" on public.profiles;
drop policy if exists "update own profile" on public.profiles;
drop policy if exists "insert own profile" on public.profiles;
create policy "read own or staff" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "insert own profile" on public.profiles
  for insert with check (id = auth.uid());

-- ════════════════════════════════════════════════════════════════════════
--  SCHOOLS  (institutional accounts) + membership
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.schools (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  city        text,
  country     text default 'Kazakhstan',
  is_accredited boolean not null default false,
  package     text,                         -- e.g. 'starter' | 'institutional'
  contact_email text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.schools enable row level security;
create trigger schools_updated_at before update on public.schools
  for each row execute function public.set_updated_at();

create table if not exists public.school_members (
  school_id uuid not null references public.schools(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  is_school_admin boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (school_id, user_id)
);
alter table public.school_members enable row level security;

-- Now wire profiles.school_id → schools
do $$ begin
  alter table public.profiles
    add constraint profiles_school_fk
    foreign key (school_id) references public.schools(id) on delete set null;
exception when duplicate_object then null; end $$;

-- Helper: is the current user an admin of a given school?
create or replace function public.is_school_admin(_school_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members
    where school_id = _school_id and user_id = auth.uid() and is_school_admin
  );
$$;

drop policy if exists "school read"   on public.schools;
drop policy if exists "school manage" on public.schools;
create policy "school read" on public.schools
  for select using (
    public.is_staff()
    or exists (select 1 from public.school_members m
               where m.school_id = id and m.user_id = auth.uid())
  );
create policy "school manage" on public.schools
  for all using (public.is_admin() or public.is_school_admin(id))
  with check (public.is_admin() or public.is_school_admin(id));

drop policy if exists "members read"   on public.school_members;
drop policy if exists "members manage" on public.school_members;
create policy "members read" on public.school_members
  for select using (
    user_id = auth.uid() or public.is_staff() or public.is_school_admin(school_id)
  );
create policy "members manage" on public.school_members
  for all using (public.is_admin() or public.is_school_admin(school_id))
  with check (public.is_admin() or public.is_school_admin(school_id));

-- ════════════════════════════════════════════════════════════════════════
--  ASSESSMENT RESULTS  (the PSA — positively-keyed, per substandard)
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.assessment_results (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  -- which slice of the framework was assessed
  substandard   text not null,              -- e.g. '10.3'  (NULL-free)
  target_stage  smallint,                   -- 1..5
  instrument    text default 'PSA',         -- PSA | self_assessment | option_c
  -- raw answers as submitted: { "C-10.3.1-a": 2, ... }
  responses     jsonb not null default '{}'::jsonb,
  -- computed output: embeddedness, band, per-descriptor profile, etc.
  scores        jsonb not null default '{}'::jsonb,
  overall_band  text,                       -- e.g. 'Embedded' | 'Developing'
  completed_at  timestamptz,
  created_at    timestamptz not null default now()
);
alter table public.assessment_results enable row level security;
create index if not exists idx_results_user on public.assessment_results(user_id);
create index if not exists idx_results_sub  on public.assessment_results(substandard);

drop policy if exists "own results read"   on public.assessment_results;
drop policy if exists "own results write"  on public.assessment_results;
drop policy if exists "staff results read" on public.assessment_results;
create policy "own results read" on public.assessment_results
  for select using (user_id = auth.uid());
create policy "own results write" on public.assessment_results
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff results read" on public.assessment_results
  for select using (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  PORTFOLIOS  + evidence
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.portfolios (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  target       public.designation not null,
  status       public.portfolio_status not null default 'draft',
  assessor_id  uuid references auth.users(id) on delete set null,
  submitted_at timestamptz,
  decided_at   timestamptz,
  assessor_note text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, target)                  -- one portfolio per designation
);
alter table public.portfolios enable row level security;
create trigger portfolios_updated_at before update on public.portfolios
  for each row execute function public.set_updated_at();

create table if not exists public.portfolio_evidence (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  type         public.evidence_type not null,
  title        text not null,
  description  text,
  -- framework descriptor codes this evidence maps to: ['1.1.1','10.3.4']
  descriptor_codes text[] not null default '{}',
  file_path    text,                        -- path in the 'evidence' storage bucket
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.portfolio_evidence enable row level security;
create trigger evidence_updated_at before update on public.portfolio_evidence
  for each row execute function public.set_updated_at();
create index if not exists idx_evidence_portfolio on public.portfolio_evidence(portfolio_id);

-- Owner = the teacher who owns the parent portfolio
create or replace function public.owns_portfolio(_portfolio_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.portfolios
    where id = _portfolio_id and user_id = auth.uid()
  );
$$;

drop policy if exists "portfolio owner all"  on public.portfolios;
drop policy if exists "portfolio staff read" on public.portfolios;
drop policy if exists "assessor update assigned" on public.portfolios;
create policy "portfolio owner all" on public.portfolios
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "portfolio staff read" on public.portfolios
  for select using (public.is_staff());
create policy "assessor update assigned" on public.portfolios
  for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "evidence owner all"  on public.portfolio_evidence;
drop policy if exists "evidence staff read" on public.portfolio_evidence;
create policy "evidence owner all" on public.portfolio_evidence
  for all using (public.owns_portfolio(portfolio_id))
  with check (public.owns_portfolio(portfolio_id));
create policy "evidence staff read" on public.portfolio_evidence
  for select using (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  CERTIFICATIONS  (the formal credential lifecycle)
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.certifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  designation  public.designation not null,
  status       public.certification_status not null default 'not_started',
  portfolio_id uuid references public.portfolios(id) on delete set null,
  awarded_at   timestamptz,
  expires_at   timestamptz,                 -- credentials renew periodically
  certificate_no text unique,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.certifications enable row level security;
create trigger certifications_updated_at before update on public.certifications
  for each row execute function public.set_updated_at();

drop policy if exists "cert owner read"  on public.certifications;
drop policy if exists "cert staff all"   on public.certifications;
create policy "cert owner read" on public.certifications
  for select using (user_id = auth.uid());
create policy "cert staff all" on public.certifications
  for all using (public.is_staff()) with check (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  CONTACT / ENQUIRY SUBMISSIONS  (public form → admin inbox)
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.contact_submissions (
  id          uuid primary key default gen_random_uuid(),
  type        public.submission_type not null default 'general',
  name        text not null,
  email       text not null,
  organisation text,
  message     text not null,
  preferred_lang public.lang default 'en',
  -- if a logged-in user submitted, capture them; anonymous is fine too
  user_id     uuid references auth.users(id) on delete set null,
  is_handled  boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.contact_submissions enable row level security;
create index if not exists idx_contact_unhandled
  on public.contact_submissions(is_handled, created_at desc);

-- Anyone (incl. anonymous visitors) may submit; only staff may read/manage.
drop policy if exists "anyone submit"     on public.contact_submissions;
drop policy if exists "staff read submit" on public.contact_submissions;
drop policy if exists "staff manage submit" on public.contact_submissions;
create policy "anyone submit" on public.contact_submissions
  for insert with check (true);
create policy "staff read submit" on public.contact_submissions
  for select using (public.is_staff());
create policy "staff manage submit" on public.contact_submissions
  for update using (public.is_staff()) with check (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  STORAGE  (private bucket for portfolio evidence files)
-- ════════════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public)
values ('evidence', 'evidence', false)
on conflict (id) do nothing;

-- Convention: files live under  <auth.uid()>/<portfolio_id>/<filename>
-- so the first path segment is the owner's user id.
drop policy if exists "evidence read own"   on storage.objects;
drop policy if exists "evidence write own"  on storage.objects;
drop policy if exists "evidence staff read" on storage.objects;
create policy "evidence read own" on storage.objects
  for select using (
    bucket_id = 'evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "evidence write own" on storage.objects
  for insert with check (
    bucket_id = 'evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "evidence staff read" on storage.objects
  for select using (bucket_id = 'evidence' and public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  DONE.
--
--  To make yourself an admin after you've signed up once, run (with your
--  user id from auth.users):
--    insert into public.user_roles (user_id, role)
--    values ('<your-user-uuid>', 'admin')
--    on conflict do nothing;
--
--  Note on framework reference data (6 domains · 10 standards · 43 substandards
--  · 440 descriptors): that lives in framework-data.js as your single source of
--  truth, so descriptor codes here are stored as text (e.g. '10.3.4'). If you
--  later want them in the DB for joins/reporting, add reference tables and seed
--  from that file — ask and I'll generate the seed.
-- ════════════════════════════════════════════════════════════════════════
