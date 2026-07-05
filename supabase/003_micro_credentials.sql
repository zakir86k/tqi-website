-- ════════════════════════════════════════════════════════════════════════
--  TQI — Migration 003: Micro-credential ladder
--  Paste into Supabase → SQL Editor → New query → Run.
--  Additive only — does not alter anything from migrations 001–002.
--  Companion spec: TQI_Micro_Credential_Ladder_Spec.md
--
--  Covers: Level 1 (descriptor progress, free, no credential), Level 2
--  (substandard micro-credentials, Open Badges 3.0 AchievementCredential),
--  Level 4 (institutional recognition, EndorsementCredential). Level 3
--  (stage certification) needs NO new table — it's the existing
--  certifications/portfolios pipeline with a badge-issuance step added
--  on award; see the spec §1 "Level 3".
-- ════════════════════════════════════════════════════════════════════════

-- ── LEVEL 1 — Descriptor progress (free tier, no credential) ────────────
create table if not exists public.descriptor_progress (
  user_id        uuid not null references auth.users(id) on delete cascade,
  descriptor_code text not null,          -- code_3p, e.g. '10.3.4'
  stage          public.career_stage not null,
  reflection_logged boolean not null default false,
  completed_at   timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (user_id, descriptor_code, stage)
);
alter table public.descriptor_progress enable row level security;
create trigger descriptor_progress_updated_at before update on public.descriptor_progress
  for each row execute function public.set_updated_at();
create index if not exists idx_progress_user on public.descriptor_progress(user_id);

drop policy if exists "progress owner all"  on public.descriptor_progress;
drop policy if exists "progress staff read" on public.descriptor_progress;
create policy "progress owner all" on public.descriptor_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progress staff read" on public.descriptor_progress
  for select using (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  LEVEL 2 — Substandard micro-credentials (premium, OB3 AchievementCredential)
--  No user-insert policy anywhere in this section, deliberately: badges are
--  issued only by the badge-issuance Edge Function under the service role.
--  A teacher who could insert their own row could self-issue a credential —
--  see spec §3.
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.micro_credentials (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  substandard_code text not null,          -- code_2p, e.g. '10.3'
  stage            public.career_stage not null,
  -- snapshot of the descriptor codes this credential covered AT ISSUANCE —
  -- the canonical index may evolve after issuance; this is what was true
  -- when the badge was signed. See spec §4 on re-issuance policy.
  descriptor_codes text[] not null default '{}',
  credential_json  jsonb not null,         -- the full issued AchievementCredential
  issued_at        timestamptz not null default now(),
  revoked_at       timestamptz,
  revoked_reason   text,
  updated_at       timestamptz not null default now(),
  unique (user_id, substandard_code, stage)
);
alter table public.micro_credentials enable row level security;
create trigger micro_credentials_updated_at before update on public.micro_credentials
  for each row execute function public.set_updated_at();
create index if not exists idx_credentials_user on public.micro_credentials(user_id);

drop policy if exists "credential owner read" on public.micro_credentials;
drop policy if exists "credential staff all"  on public.micro_credentials;
create policy "credential owner read" on public.micro_credentials
  for select using (user_id = auth.uid());
create policy "credential staff all" on public.micro_credentials
  for all using (public.is_staff()) with check (public.is_staff());
-- Note: "staff all" covers the Edge Function's writes when it runs under a
-- staff/service context. If the Edge Function instead runs purely under the
-- service_role key, RLS is bypassed entirely for its inserts — either
-- pattern is fine; this policy exists so admin tooling can also revoke.

-- ════════════════════════════════════════════════════════════════════════
--  LEVEL 4 — Institutional recognition (school-level, EndorsementCredential)
--  Same no-user-insert rule as Level 2.
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.institutional_recognitions (
  id              uuid primary key default gen_random_uuid(),
  school_id       uuid not null references public.schools(id) on delete cascade,
  recognition_type text not null,          -- e.g. 'staff_engagement_threshold'
  threshold_note  text,                    -- human-readable record of what was met
  credential_json jsonb not null,          -- the full issued EndorsementCredential
  awarded_at      timestamptz not null default now(),
  revoked_at      timestamptz,
  revoked_reason  text,
  updated_at      timestamptz not null default now()
);
alter table public.institutional_recognitions enable row level security;
create trigger institutional_recognitions_updated_at before update on public.institutional_recognitions
  for each row execute function public.set_updated_at();
create index if not exists idx_recognitions_school on public.institutional_recognitions(school_id);

drop policy if exists "recognition school read" on public.institutional_recognitions;
drop policy if exists "recognition staff all"   on public.institutional_recognitions;
create policy "recognition school read" on public.institutional_recognitions
  for select using (
    exists (
      select 1 from public.school_members
      where school_id = institutional_recognitions.school_id
        and user_id = auth.uid()
    )
  );
create policy "recognition staff all" on public.institutional_recognitions
  for all using (public.is_staff()) with check (public.is_staff());

-- ════════════════════════════════════════════════════════════════════════
--  DONE.
--
--  This migration does NOT touch schools.is_accredited directly — the
--  Layer 5 analytics job that computes Level 4 thresholds is responsible
--  for flipping that flag when it inserts a row here. Keeping the flag-flip
--  in application logic (not a trigger on this table) is deliberate: the
--  threshold formula is a business decision (spec §4, open) and will
--  change before it's final. Wiring a DB trigger to an unstable formula
--  now would mean migrating the trigger later; a plain application-level
--  write doesn't have that cost.
-- ════════════════════════════════════════════════════════════════════════
