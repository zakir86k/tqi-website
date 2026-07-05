-- ════════════════════════════════════════════════════════════════════════
--  TQI — Migration 004: Framework reference tables
--  Paste into Supabase → SQL Editor → Run, THEN import dist/seed/*.csv via
--  Table Editor → Import (order: domains → standards → substandards →
--  descriptors → stage_cells; hierarchy matters).
--  Additive — replaces the frontend framework-data.js as the platform's
--  descriptor read path (schema.sql's closing note anticipated exactly this).
--  READ-ONLY data: seeded from the canonical Descriptor Index Sheet by
--  tqi-index-etl; re-seeded on framework release, never hand-edited here.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists public.fw_domains (
  id       int primary key,
  title_en text not null
);

create table if not exists public.fw_standards (
  id        int primary key,
  domain_id int not null references public.fw_domains(id),
  title_en  text not null
);

create table if not exists public.fw_substandards (
  code_2p     text primary key,            -- '10.3'
  standard_id int not null references public.fw_standards(id),
  title_en    text not null,
  title_ru    text,
  title_kk    text
);

create table if not exists public.fw_descriptors (
  code_3p          text primary key,       -- '10.3.4'
  code_2p          text not null references public.fw_substandards(code_2p),
  standard_id      int not null references public.fw_standards(id),
  title_en         text not null,
  title_ru         text,
  title_kk         text,
  is_ai_descriptor boolean not null default false   -- DERIVED by ETL, not canonical
);

create table if not exists public.fw_stage_cells (
  code_4p     text primary key,            -- '10.3.4.2' — THE SPINE
  code_3p     text not null references public.fw_descriptors(code_3p),
  stage       smallint not null check (stage between 1 and 5),
  text_en     text not null,
  text_ru     text,
  text_kk     text,
  change_flag text
);
create index if not exists idx_cells_descriptor on public.fw_stage_cells(code_3p);

-- ── RLS: framework reference data is public-read (the open tier shows the
--    full descriptor tables on the website; the free/premium boundary lives
--    on MATERIALS, not on the framework itself). No user writes ever —
--    seeding happens via service role / Table Editor import only.
alter table public.fw_domains      enable row level security;
alter table public.fw_standards    enable row level security;
alter table public.fw_substandards enable row level security;
alter table public.fw_descriptors  enable row level security;
alter table public.fw_stage_cells  enable row level security;

drop policy if exists "public read" on public.fw_domains;
drop policy if exists "public read" on public.fw_standards;
drop policy if exists "public read" on public.fw_substandards;
drop policy if exists "public read" on public.fw_descriptors;
drop policy if exists "public read" on public.fw_stage_cells;
create policy "public read" on public.fw_domains      for select using (true);
create policy "public read" on public.fw_standards    for select using (true);
create policy "public read" on public.fw_substandards for select using (true);
create policy "public read" on public.fw_descriptors  for select using (true);
create policy "public read" on public.fw_stage_cells  for select using (true);

-- ════════════════════════════════════════════════════════════════════════
--  DONE. Re-seed procedure on framework release:
--    truncate fw_stage_cells, fw_descriptors, fw_substandards,
--             fw_standards, fw_domains cascade;
--    then re-import the fresh dist/seed/*.csv set in hierarchy order.
--  The descriptor_progress / micro_credentials tables (003) reference codes
--  as text, not FKs, so re-seeding never breaks issued credentials — their
--  code snapshots stand independently, by design (spec §3).
-- ════════════════════════════════════════════════════════════════════════
