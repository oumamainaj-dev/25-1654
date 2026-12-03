-- Run ONCE in Supabase → SQL Editor (adds the table for the brands catalogue photos you upload).
create table if not exists public.model_photos (
  key         text primary key,           -- "<brand-slug>__<model-slug>"
  url         text not null,
  credit      text not null default '',
  "createdAt" timestamptz not null default now()
);
alter table public.model_photos enable row level security;
drop policy if exists model_photos_select on public.model_photos;
create policy model_photos_select on public.model_photos for select using (true);
drop policy if exists model_photos_write on public.model_photos;
create policy model_photos_write on public.model_photos for all using (public.is_staff()) with check (public.is_staff());
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='model_photos') then
    alter publication supabase_realtime add table public.model_photos;
  end if;
end $$;