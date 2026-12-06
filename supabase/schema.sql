-- =====================================================================
-- Tesco Auto — Supabase schema (tables, security rules, functions, realtime, storage)
-- Run this ONCE: Supabase dashboard → SQL Editor → New query → paste all → Run.
-- It is safe to run again (uses IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- STAFF (created first because the security helper functions read it)
-- ---------------------------------------------------------------------
create table if not exists public.staff (
  uid   uuid primary key references auth.users(id) on delete cascade,
  name  text not null default '',
  email text not null default '',
  role  text not null check (role in ('Owner','Manager','Sales','Workshop','Clearing','Finance','Read-only'))
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where uid = auth.uid());
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where uid = auth.uid() and role = 'Owner');
$$;

-- Role check used by the write rules. Mirrors the role matrix shown in Admin → Users & roles.
create or replace function public.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where uid = auth.uid() and role = any(roles));
$$;

-- ---------------------------------------------------------------------
-- TABLES
-- ---------------------------------------------------------------------
create table if not exists public.vehicles (
  slug        text primary key,
  id          text not null,
  make        text not null,
  model       text not null,
  year        int  not null,
  price       bigint not null default 0,
  mileage     int  not null default 0,
  fuel        text not null,
  gearbox     text not null,
  drive       text not null,
  engine      text not null default '',
  body        text not null default '',
  seats       int  not null default 5,
  klass       text not null,
  lifestyles  text[] not null default '{}',
  origin      text not null default '',
  photo       text not null default '',
  gallery     text[] not null default '{}',
  status      text not null default 'Available',
  safety      numeric not null default 0,
  rating      numeric not null default 0,
  reviews     int  not null default 0,
  consumption text not null default '',
  colour      text not null default '',
  features    text[] not null default '{}',
  blurb       text not null default ''
);

create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  ref           text not null,
  name          text not null default '',
  email         text,
  type          text not null,
  vehicle       text not null default '',
  status        text not null default 'New',
  phone         text not null default '',
  "when"        text not null default '',
  message       text,
  amount        bigint,
  "assignedTo"  text,
  "customerUid" uuid,
  timeline      jsonb not null default '[]'::jsonb,
  "createdAt"   timestamptz not null default now()
);

create table if not exists public.shipments (
  id            text primary key,
  vehicle       text not null default '',
  vessel        text not null default '',
  origin        text not null default '',
  stage         int  not null default 0,
  eta           text not null default '',
  "etaDays"     int  not null default 0,
  customer      text not null default '',
  "customerUid" uuid,
  bl            text not null default '',
  mmsi          text
);

create table if not exists public.invoices (
  id            uuid primary key default gen_random_uuid(),
  no            text not null,
  customer      text not null default '',
  "customerUid" uuid,
  item          text not null default '',
  amount        bigint not null default 0,
  date          text not null,
  due           text not null,
  status        text not null default 'Draft' check (status in ('Draft','Sent','Paid','Overdue'))
);

create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  audience      text not null check (audience in ('admin','customer')),
  kind          text not null default '',
  title         text not null default '',
  detail        text not null default '',
  unread        boolean not null default true,
  "recipientUid" uuid,
  "createdAt"   timestamptz not null default now()
);

create table if not exists public.users (
  uid        uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  email      text not null default '',
  phone      text not null default '',
  since      text not null default '',
  kra        text not null default '',
  location   text not null default '',
  branch     text not null default '',
  "idNumber" text not null default '',
  wishlist   text[] not null default '{}',
  prefs      jsonb not null default '{}'::jsonb,
  documents  jsonb not null default '{}'::jsonb
);

create table if not exists public.alerts (
  id          uuid primary key default gen_random_uuid(),
  "userUid"   uuid not null references auth.users(id) on delete cascade,
  vehicle     text not null default '',
  slug        text,
  target      bigint not null default 0,
  channel     text not null default 'Email',
  "createdAt" timestamptz not null default now()
);

create table if not exists public.reviews (
  id            uuid primary key default gen_random_uuid(),
  "vehicleSlug" text not null,
  uid           uuid not null,
  name          text not null default '',
  rating        int  not null check (rating between 1 and 5),
  "text"        text not null default '',
  "createdAt"   timestamptz not null default now()
);

create table if not exists public.staff_invites (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  role        text not null,
  "invitedBy" text not null default '',
  status      text not null default 'Pending' check (status in ('Pending','Accepted','Revoked')),
  "createdAt" timestamptz not null default now()
);

create table if not exists public.settings (
  id   text primary key,           -- 'charges' | 'site'
  data jsonb not null default '{}'::jsonb
);

create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null default '',
  excerpt     text not null default '',
  category    text not null default '',
  tag         text not null default '',
  date        text not null default '',
  "read"      text not null default '',
  photo       text not null default '',
  tint        text not null default '',
  "text"      text not null default '',
  status      text not null default 'Draft' check (status in ('Published','Draft')),
  author      text not null default '',
  body        text,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.subscribers (
  email       text primary key,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor       text not null default '',
  action      text not null default '',
  "createdAt" timestamptz not null default now()
);

create index if not exists leads_customer_idx on public.leads ("customerUid");
create index if not exists invoices_customer_idx on public.invoices ("customerUid");
create index if not exists shipments_customer_idx on public.shipments ("customerUid");
create index if not exists notifications_recipient_idx on public.notifications ("recipientUid");
create index if not exists reviews_vehicle_idx on public.reviews ("vehicleSlug");
create index if not exists alerts_user_idx on public.alerts ("userUid");

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY — nothing is readable/writable unless a policy below allows it.
-- ---------------------------------------------------------------------
alter table public.staff         enable row level security;
alter table public.vehicles      enable row level security;
alter table public.leads         enable row level security;
alter table public.shipments     enable row level security;
alter table public.invoices      enable row level security;
alter table public.notifications enable row level security;
alter table public.users         enable row level security;
alter table public.alerts        enable row level security;
alter table public.reviews       enable row level security;
alter table public.staff_invites enable row level security;
alter table public.settings      enable row level security;
alter table public.posts         enable row level security;
alter table public.subscribers   enable row level security;
alter table public.audit_log     enable row level security;

-- staff
drop policy if exists staff_select on public.staff;
create policy staff_select on public.staff for select using (uid = auth.uid() or public.is_staff());
drop policy if exists staff_write on public.staff;
create policy staff_write on public.staff for all using (public.is_owner()) with check (public.is_owner());

-- vehicles: public storefront reads, staff writes
drop policy if exists vehicles_select on public.vehicles;
create policy vehicles_select on public.vehicles for select using (true);
drop policy if exists vehicles_write on public.vehicles;
create policy vehicles_write on public.vehicles for all using (public.has_role(array['Owner','Manager','Sales'])) with check (public.has_role(array['Owner','Manager','Sales']));

-- leads: anyone may create (public forms); customers read their own; staff do everything.
-- Customers change their own request only through customer_update_lead() below.
drop policy if exists leads_insert on public.leads;
create policy leads_insert on public.leads for insert
  with check ("customerUid" is null or "customerUid" = auth.uid() or public.has_role(array['Owner','Manager','Sales','Workshop','Clearing']));
drop policy if exists leads_select on public.leads;
create policy leads_select on public.leads for select
  using (public.is_staff() or "customerUid" = auth.uid());
drop policy if exists leads_update on public.leads;
create policy leads_update on public.leads for update using (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing'])) with check (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing']));
drop policy if exists leads_delete on public.leads;
create policy leads_delete on public.leads for delete using (public.is_owner());

-- shipments: public read (the "track my shipment" tool), staff writes
drop policy if exists shipments_select on public.shipments;
create policy shipments_select on public.shipments for select using (true);
drop policy if exists shipments_write on public.shipments;
create policy shipments_write on public.shipments for all using (public.has_role(array['Owner','Manager','Clearing'])) with check (public.has_role(array['Owner','Manager','Clearing']));

-- invoices
drop policy if exists invoices_select on public.invoices;
create policy invoices_select on public.invoices for select using (public.is_staff() or "customerUid" = auth.uid());
drop policy if exists invoices_write on public.invoices;
create policy invoices_write on public.invoices for all using (public.has_role(array['Owner','Manager','Finance'])) with check (public.has_role(array['Owner','Manager','Finance']));

-- notifications: anyone may drop an ADMIN notification (new-lead alerts); staff may create any.
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications for select using (
  (audience = 'admin' and public.is_staff()) or (audience = 'customer' and "recipientUid" = auth.uid())
);
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications for insert
  with check ((audience = 'admin' and "recipientUid" is null) or public.has_role(array['Owner','Manager','Sales','Workshop','Clearing','Finance']));
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update using (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing','Finance'])) with check (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing','Finance']));
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications for delete using (public.is_owner());

-- users (customer profiles)
drop policy if exists users_select on public.users;
create policy users_select on public.users for select using (uid = auth.uid() or public.is_staff());
drop policy if exists users_insert on public.users;
create policy users_insert on public.users for insert with check (uid = auth.uid());
drop policy if exists users_update on public.users;
create policy users_update on public.users for update using (uid = auth.uid()) with check (uid = auth.uid());
drop policy if exists users_delete on public.users;
create policy users_delete on public.users for delete using (uid = auth.uid());

-- alerts (private price alerts)
drop policy if exists alerts_all on public.alerts;
create policy alerts_all on public.alerts for all using ("userUid" = auth.uid()) with check ("userUid" = auth.uid());

-- reviews: public read, signed-in create as yourself, staff/self delete
drop policy if exists reviews_select on public.reviews;
create policy reviews_select on public.reviews for select using (true);
drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews for insert with check (uid = auth.uid());
drop policy if exists reviews_delete on public.reviews;
create policy reviews_delete on public.reviews for delete using (public.is_staff() or uid = auth.uid());

-- staff invites: owners only
drop policy if exists invites_all on public.staff_invites;
create policy invites_all on public.staff_invites for all using (public.is_owner()) with check (public.is_owner());

-- settings: public read (payment toggles / charge overrides show on the site), staff write
drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select using (true);
drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings for all using (
  (id = 'site' and public.is_owner()) or (id = 'charges' and public.has_role(array['Owner','Manager','Clearing','Finance']))
) with check (
  (id = 'site' and public.is_owner()) or (id = 'charges' and public.has_role(array['Owner','Manager','Clearing','Finance']))
);

-- posts: public sees Published only; staff see and write everything
drop policy if exists posts_select on public.posts;
create policy posts_select on public.posts for select using (status = 'Published' or public.is_staff());
drop policy if exists posts_write on public.posts;
create policy posts_write on public.posts for all using (public.has_role(array['Owner','Manager','Sales'])) with check (public.has_role(array['Owner','Manager','Sales']));

-- subscribers: anyone may sign up; only staff read/delete
drop policy if exists subscribers_insert on public.subscribers;
create policy subscribers_insert on public.subscribers for insert with check (true);
drop policy if exists subscribers_select on public.subscribers;
create policy subscribers_select on public.subscribers for select using (public.is_staff());
drop policy if exists subscribers_delete on public.subscribers;
create policy subscribers_delete on public.subscribers for delete using (public.has_role(array['Owner','Manager']));

-- audit log: staff only
drop policy if exists audit_insert on public.audit_log;
create policy audit_insert on public.audit_log for insert with check (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing','Finance']));
drop policy if exists audit_select on public.audit_log;
create policy audit_select on public.audit_log for select using (public.is_staff());

-- Brands catalogue photos uploaded by staff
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
create policy model_photos_write on public.model_photos for all using (public.has_role(array['Owner','Manager','Sales'])) with check (public.has_role(array['Owner','Manager','Sales']));
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='model_photos') then
    alter publication supabase_realtime add table public.model_photos;
  end if;
end $$;

-- Catalogue spec sheets + chassis columns
create table if not exists public.catalogue_specs (
  key         text primary key,          -- "<brand-slug>__<model-slug>"
  specs       jsonb not null default '{}'::jsonb,
  "createdAt" timestamptz not null default now()
);
alter table public.catalogue_specs enable row level security;
drop policy if exists catalogue_specs_select on public.catalogue_specs;
create policy catalogue_specs_select on public.catalogue_specs for select using (true);
drop policy if exists catalogue_specs_write on public.catalogue_specs;
create policy catalogue_specs_write on public.catalogue_specs for all using (public.has_role(array['Owner','Manager','Sales'])) with check (public.has_role(array['Owner','Manager','Sales']));
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='catalogue_specs') then
    alter publication supabase_realtime add table public.catalogue_specs;
  end if;
end $$;

alter table public.vehicles add column if not exists chassis text not null default '';
alter table public.vehicles add column if not exists "modelCode" text not null default '';

-- ---------------------------------------------------------------------
-- FUNCTIONS the app calls (each checks who is calling)
-- ---------------------------------------------------------------------

-- Auto-create the customer profile row when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (uid, email, since)
  values (new.id, coalesce(new.email, ''), to_char(now(), 'YYYY-MM-DD'))
  on conflict (uid) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Back-fill profiles for accounts created before this trigger existed.
insert into public.users (uid, email, since)
select id, coalesce(email, ''), to_char(created_at, 'YYYY-MM-DD') from auth.users
on conflict (uid) do nothing;

-- Staff or the lead's own customer may append to the timeline.
create or replace function public.lead_timeline_append(p_id uuid, p_entry jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.leads set timeline = coalesce(timeline, '[]'::jsonb) || jsonb_build_array(p_entry)
  where id = p_id and (public.has_role(array['Owner','Manager','Sales','Workshop','Clearing']) or "customerUid" = auth.uid());
  if not found then raise exception 'Not allowed'; end if;
end;
$$;

-- Customer cancels / reschedules their OWN request (status, when, timeline only).
create or replace function public.customer_update_lead(p_id uuid, p_status text, p_when text, p_entry jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.leads set
    status   = coalesce(p_status, status),
    "when"   = coalesce(p_when, "when"),
    timeline = coalesce(timeline, '[]'::jsonb) || jsonb_build_array(p_entry)
  where id = p_id and "customerUid" = auth.uid();
  if not found then raise exception 'Not allowed'; end if;
end;
$$;

create or replace function public.wishlist_add(p_slug text) returns void
language sql security definer set search_path = public as $$
  update public.users set wishlist = case when p_slug = any(wishlist) then wishlist else array_append(wishlist, p_slug) end
  where uid = auth.uid();
$$;

create or replace function public.wishlist_remove(p_slug text) returns void
language sql security definer set search_path = public as $$
  update public.users set wishlist = array_remove(wishlist, p_slug) where uid = auth.uid();
$$;

create or replace function public.set_pref(p_key text, p_value boolean) returns void
language sql security definer set search_path = public as $$
  update public.users set prefs = coalesce(prefs, '{}'::jsonb) || jsonb_build_object(p_key, p_value) where uid = auth.uid();
$$;

create or replace function public.set_document(p_key text, p_doc jsonb) returns void
language sql security definer set search_path = public as $$
  update public.users set documents = coalesce(documents, '{}'::jsonb) || jsonb_build_object(p_key, p_doc) where uid = auth.uid();
$$;

create or replace function public.mark_notifications_read(p_ids uuid[]) returns void
language sql security definer set search_path = public as $$
  update public.notifications set unread = false
  where id = any(p_ids)
    and ((audience = 'admin' and public.is_staff()) or (audience = 'customer' and "recipientUid" = auth.uid()));
$$;

-- Customer deletes their own account (profile, alerts etc. cascade).
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.lead_timeline_append(uuid, jsonb) from public;
revoke all on function public.customer_update_lead(uuid, text, text, jsonb) from public;
revoke all on function public.wishlist_add(text) from public;
revoke all on function public.wishlist_remove(text) from public;
revoke all on function public.set_pref(text, boolean) from public;
revoke all on function public.set_document(text, jsonb) from public;
revoke all on function public.mark_notifications_read(uuid[]) from public;
revoke all on function public.delete_my_account() from public;
grant execute on function public.lead_timeline_append(uuid, jsonb) to authenticated;
grant execute on function public.customer_update_lead(uuid, text, text, jsonb) to authenticated;
grant execute on function public.wishlist_add(text) to authenticated;
grant execute on function public.wishlist_remove(text) to authenticated;
grant execute on function public.set_pref(text, boolean) to authenticated;
grant execute on function public.set_document(text, jsonb) to authenticated;
grant execute on function public.mark_notifications_read(uuid[]) to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------------
-- REALTIME — lets the website update live when data changes
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['vehicles','leads','shipments','invoices','notifications','users','alerts','reviews','staff','staff_invites','settings','posts','subscribers','audit_log']
  loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- STORAGE — photo buckets (free tier: 1 GB)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('vehicles', 'vehicles', true)
  on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('site', 'site', true)
  on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('customer-documents', 'customer-documents', false)
  on conflict (id) do update set public = false;

drop policy if exists "public read vehicle+site images" on storage.objects;
create policy "public read vehicle+site images" on storage.objects for select
  using (bucket_id in ('vehicles','site'));

drop policy if exists "staff write vehicle+site images" on storage.objects;
create policy "staff write vehicle+site images" on storage.objects for insert to authenticated
  with check (bucket_id in ('vehicles','site') and public.has_role(array['Owner','Manager','Sales']));

drop policy if exists "staff update vehicle+site images" on storage.objects;
create policy "staff update vehicle+site images" on storage.objects for update to authenticated
  using (bucket_id in ('vehicles','site') and public.has_role(array['Owner','Manager','Sales']));

drop policy if exists "staff delete vehicle+site images" on storage.objects;
create policy "staff delete vehicle+site images" on storage.objects for delete to authenticated
  using (bucket_id in ('vehicles','site') and public.has_role(array['Owner','Manager','Sales']));

drop policy if exists "customer docs own folder select" on storage.objects;
create policy "customer docs own folder select" on storage.objects for select to authenticated
  using (bucket_id = 'customer-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

drop policy if exists "customer docs own folder insert" on storage.objects;
create policy "customer docs own folder insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'customer-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "customer docs own folder update" on storage.objects;
create policy "customer docs own folder update" on storage.objects for update to authenticated
  using (bucket_id = 'customer-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "customer docs own folder delete" on storage.objects;
create policy "customer docs own folder delete" on storage.objects for delete to authenticated
  using (bucket_id = 'customer-documents' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- AFTER RUNNING THIS: make yourself the first Owner (change the email to yours):
--
--   insert into public.staff (uid, name, email, role)
--   select id, 'Your Name', email, 'Owner' from auth.users where email = 'jmaina6869@gmail.com'
--   on conflict (uid) do update set role = 'Owner';
--
-- (Sign up on the website with that email first so the account exists.)
-- =====================================================================