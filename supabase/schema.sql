-- Antiquité School — schéma Supabase de référence
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin'))
);
create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null, genre text, bio text, image_url text,
  instagram_url text, spotify_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  title text not null, artist_name text not null,
  format text not null check (format in ('Single','EP','Album','Clip')),
  release_date date, cover_url text, streaming_url text, description text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, request_type text not null,
  message text not null, created_at timestamptz not null default now()
);

-- Indexes for public catalogue filtering and admin inbox ordering.
create index if not exists artists_status_created_at_idx on public.artists (status, created_at desc);
create index if not exists releases_status_release_date_idx on public.releases (status, release_date desc);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.user_roles enable row level security;
alter table public.artists enable row level security;
alter table public.releases enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "Admins manage artists" on public.artists;
drop policy if exists "Admins read all artists" on public.artists;
drop policy if exists "Public can read published artists" on public.artists;
drop policy if exists "Public reads published artists" on public.artists;
drop policy if exists "Authenticated reads published or manages all artists" on public.artists;
drop policy if exists "Admins insert artists" on public.artists;
drop policy if exists "Admins update artists" on public.artists;
drop policy if exists "Admins delete artists" on public.artists;
create policy "Public reads published artists" on public.artists for select to anon using (status='published');
create policy "Authenticated reads published or manages all artists" on public.artists for select to authenticated using (
 status='published' or exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins insert artists" on public.artists for insert to authenticated with check (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins update artists" on public.artists for update to authenticated using (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
) with check (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins delete artists" on public.artists for delete to authenticated using (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);

drop policy if exists "Admins manage releases" on public.releases;
drop policy if exists "Admins read all releases" on public.releases;
drop policy if exists "Public can read published releases" on public.releases;
drop policy if exists "Public reads published releases" on public.releases;
drop policy if exists "Authenticated reads published or manages all releases" on public.releases;
drop policy if exists "Admins insert releases" on public.releases;
drop policy if exists "Admins update releases" on public.releases;
drop policy if exists "Admins delete releases" on public.releases;
create policy "Public reads published releases" on public.releases for select to anon using (status='published');
create policy "Authenticated reads published or manages all releases" on public.releases for select to authenticated using (
 status='published' or exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins insert releases" on public.releases for insert to authenticated with check (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins update releases" on public.releases for update to authenticated using (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
) with check (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);
create policy "Admins delete releases" on public.releases for delete to authenticated using (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);

drop policy if exists "Admins can read own role" on public.user_roles;
drop policy if exists "Users read own role" on public.user_roles;
create policy "Users read own role" on public.user_roles for select to authenticated using (user_id=(select auth.uid()));

drop policy if exists "Visitors can send contact messages" on public.contact_messages;
create policy "Visitors can send contact messages" on public.contact_messages
for insert to anon, authenticated with check (
 length(trim(name)) between 2 and 120
 and length(trim(email)) between 5 and 254
 and length(trim(message)) between 5 and 5000
);
drop policy if exists "Admins read contact messages" on public.contact_messages;
create policy "Admins read contact messages" on public.contact_messages for select to authenticated using (
 exists(select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role='admin')
);

-- Legacy SECURITY DEFINER helper is no longer used by the policies.
drop function if exists public.is_label_admin();

-- Remove broad project-level/default grants that would bypass the intended least-privilege model.
revoke all privileges on table public.artists, public.releases, public.contact_messages, public.user_roles
  from anon, authenticated;

-- Public visitors can only read published catalogue rows and submit contact requests.
grant usage on schema public to anon, authenticated;
grant select on public.artists, public.releases to anon, authenticated;
grant insert, update, delete on public.artists, public.releases to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages, public.user_roles to authenticated;

-- New tables created by the postgres migration owner must not inherit broad API grants.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
