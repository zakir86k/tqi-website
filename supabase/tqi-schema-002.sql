-- ════════════════════════════════════════════════════════════════════════
--  TQI — Supabase schema migration 002
--  Run AFTER schema.sql (migration 001).
--  Paste into Supabase → SQL Editor → New query → Run.
--
--  Adds:
--    1. GIN index on portfolio_evidence.descriptor_codes   (perf fix)
--    2. Storage UPDATE / DELETE policies                   (bug fix)
--    3. module_type + progress_status enums
--    4. learning_progress  — module completion per descriptor / stage
--    5. badges             — awarded on completion milestones
--    6. development_plans  — AI-generated post-assessment plans
-- ════════════════════════════════════════════════════════════════════════


-- ── 1. GIN index — fast search by descriptor code ────────────────────────
create index if not exists idx_evidence_descriptors
  on public.portfolio_evidence using gin(descriptor_codes);


-- ── 2. Storage: add missing UPDATE + DELETE for evidence owners ───────────
drop policy if exists "evidence update own" on storage.objects;
drop policy if exists "evidence delete own" on storage.objects;

create policy "evidence update own" on storage.objects
  for update using (
    bucket_id = 'evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "evidence delete own" on storage.objects
  for delete using (
    bucket_id = 'evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );


-- ── 3. New enums ─────────────────────────────────────────────────────────

-- Module types match the TQI materials architecture:
--   micro    → one per descriptor, free tier, ~15 min
--   core     → one per substandard, premium, ~45 min
--   deep     → extended study, premium
--   portfolio→ portfolio-building guide, premium
--   tool     → reference / classroom tool, free
--   transition → stage-crossing bridge module, premium
do $$ begin
  create type public.module_type as enum
    ('micro', 'core', 'deep', 'portfolio', 'tool', 'transition');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.progress_status as enum
    ('not_started', 'in_progress', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.plan_status as enum
    ('active', 'completed', 'archived');
exception when duplicate_object then null; end $$;


-- ════════════════════════════════════════════════════════════════════════
--  LEARNING PROGRESS
--  One row per (user, descriptor_code, stage, module_type).
--  Keyed on the 3-part descriptor code (e.g. '10.3.4') + stage (1..5).
--  The 4-part stage-cell code can be derived as descriptor_code || '.' || stage.
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.learning_progress (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,

  -- framework address
  descriptor_code text not null,          -- 3-part:  '10.3.4'
  stage           smallint not null       -- 1..5
                  check (stage between 1 and 5),
  module_type     public.module_type not null,

  -- progress
  status          public.progress_status not null default 'not_started',
  started_at      timestamptz,
  completed_at    timestamptz,
  time_spent_mins integer not null default 0
                  check (time_spent_mins >= 0),

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- one row per (user, descriptor, stage, module type)
  unique (user_id, descriptor_code, stage, module_type)
);

alter table public.learning_progress enable row level security;

create trigger learning_progress_updated_at
  before update on public.learning_progress
  for each row execute function public.set_updated_at();

-- Indexes
create index if not exists idx_lp_user
  on public.learning_progress(user_id);
create index if not exists idx_lp_descriptor
  on public.learning_progress(descriptor_code);
create index if not exists idx_lp_user_status
  on public.learning_progress(user_id, status);

-- RLS: teachers manage their own; staff may read all (cohort analytics).
drop policy if exists "lp own all"    on public.learning_progress;
drop policy if exists "lp staff read" on public.learning_progress;

create policy "lp own all" on public.learning_progress
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "lp staff read" on public.learning_progress
  for select using (public.is_staff());


-- ════════════════════════════════════════════════════════════════════════
--  BADGES
--  Awarded automatically when a milestone is reached.
--
--  badge_key conventions (enforced by application logic, not DB):
--    'micro:{descriptor_code}:{stage}'        e.g. 'micro:10.3.4:2'
--    'substandard:{substandard}:{stage}'      e.g. 'substandard:10.3:2'
--    'stage_complete:{stage}'                 e.g. 'stage_complete:2'
--    'certified:{designation}'                e.g. 'certified:accomplished'
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.badges (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,

  badge_key       text not null,          -- unique namespaced key (see above)
  label           text,                   -- display name, e.g. 'Micro complete · 10.3.4'
  descriptor_code text,                   -- optional: which descriptor earned this
  stage           smallint check (stage between 1 and 5),

  awarded_at      timestamptz not null default now(),

  unique (user_id, badge_key)
);

alter table public.badges enable row level security;

create index if not exists idx_badges_user
  on public.badges(user_id, awarded_at desc);

-- RLS: teachers see their own; staff see all.
drop policy if exists "badges own read"   on public.badges;
drop policy if exists "badges staff all"  on public.badges;

create policy "badges own read" on public.badges
  for select using (user_id = auth.uid());

create policy "badges staff all" on public.badges
  for all using (public.is_staff()) with check (public.is_staff());

-- Edge Function / service role issues badges — teachers cannot self-award.
-- (Insert restricted to service role in practice; no teacher insert policy.)


-- ════════════════════════════════════════════════════════════════════════
--  DEVELOPMENT PLANS
--  Generated by the Claude API after an assessment (Option A/C).
--  Stores the structured plan JSON + the prioritised descriptor list
--  so the platform can render the learning path without re-calling the AI.
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.development_plans (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,

  -- what triggered this plan
  assessment_id   uuid references public.assessment_results(id) on delete set null,
  substandard     text not null,          -- e.g. '10.3'
  target_stage    smallint check (target_stage between 1 and 5),

  -- AI output
  -- priority_codes: ordered 3-part descriptor codes to work on,
  --   e.g. ['10.3.4', '10.3.2', '10.3.7']
  priority_codes  text[] not null default '{}',

  -- plan_json: full structured response from Claude, e.g.:
  -- {
  --   "summary": "...",
  --   "descriptors": [
  --     { "code": "10.3.4", "gap": "...", "materials": ["micro:10.3.4:2"] },
  --     ...
  --   ],
  --   "next_step": "..."
  -- }
  plan_json       jsonb not null default '{}',

  -- source of the plan
  generated_by    text not null default 'claude'
                  check (generated_by in ('claude', 'manual')),

  status          public.plan_status not null default 'active',

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.development_plans enable row level security;

create trigger development_plans_updated_at
  before update on public.development_plans
  for each row execute function public.set_updated_at();

-- Indexes
create index if not exists idx_dp_user
  on public.development_plans(user_id);
create index if not exists idx_dp_assessment
  on public.development_plans(assessment_id);
create index if not exists idx_dp_user_status
  on public.development_plans(user_id, status);
-- Fast lookup by descriptor code inside priority_codes array:
create index if not exists idx_dp_priority_codes
  on public.development_plans using gin(priority_codes);

-- RLS: teachers manage their own; staff may read.
drop policy if exists "dp own all"    on public.development_plans;
drop policy if exists "dp staff read" on public.development_plans;

create policy "dp own all" on public.development_plans
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "dp staff read" on public.development_plans
  for select using (public.is_staff());


-- ════════════════════════════════════════════════════════════════════════
--  DONE — migration 002.
--
--  Summary of what each Edge Function should now write:
--
--  Assessment scoring (Option A / C)
--    → INSERT assessment_results
--    → call AI Layer → INSERT development_plans
--
--  Module completion (Module Reader)
--    → UPSERT learning_progress (set status = 'completed', completed_at)
--    → award badge if milestone reached → INSERT badges
--
--  Learning-path generation
--    → SELECT development_plans WHERE user_id = auth.uid()
--        AND status = 'active' ORDER BY created_at DESC LIMIT 1
--    → join to learning_progress to filter out already-completed modules
--
--  Certification decision
--    → UPDATE certifications SET status = 'awarded', awarded_at, certificate_no
--    → INSERT badges ('certified:{designation}')
-- ════════════════════════════════════════════════════════════════════════
