-- Run ONCE in Supabase → SQL Editor (after catalogue_photos.sql).
-- 1) Spec sheets for catalogue models, 2) chassis number + model code on stock vehicles.
create table if not exists public.catalogue_specs (
  key         text primary key,          -- "<brand-slug>__<model-slug>"
  specs       jsonb not null default '{}'::jsonb,
  "createdAt" timestamptz not null default now()
);
alter table public.catalogue_specs enable row level security;
drop policy if exists catalogue_specs_select on public.catalogue_specs;
create policy catalogue_specs_select on public.catalogue_specs for select using (true);
drop policy if exists catalogue_specs_write on public.catalogue_specs;
create policy catalogue_specs_write on public.catalogue_specs for all using (public.is_staff()) with check (public.is_staff());
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='catalogue_specs') then
    alter publication supabase_realtime add table public.catalogue_specs;
  end if;
end $$;

alter table public.vehicles add column if not exists chassis text not null default '';
alter table public.vehicles add column if not exists "modelCode" text not null default '';