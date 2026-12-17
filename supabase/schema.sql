-- Antiquité School — schéma initial Supabase
-- À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin'))
);

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  genre text,
  bio text,
  image_url text,
  instagram_url text,
  spotify_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist_name text not null,
  format text not null check (format in ('Single','EP','Album','Clip')),
  release_date date,
  cover_url text,
  streaming_url text,
  description text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  request_type text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_label_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

alter table public.user_roles enable row level security;
alter table public.artists enable row level security;
alter table public.releases enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "Admins can read own role" on public.user_roles;
create policy "Admins can read own role" on public.user_roles
for select to authenticated using (user_id = auth.uid());

drop policy if exists "Public can read published artists" on public.artists;
create policy "Public can read published artists" on public.artists
for select to anon, authenticated using (status = 'published' or public.is_label_admin());

drop policy if exists "Admins manage artists" on public.artists;
create policy "Admins manage artists" on public.artists
for all to authenticated using (public.is_label_admin()) with check (public.is_label_admin());

drop policy if exists "Public can read published releases" on public.releases;
create policy "Public can read published releases" on public.releases
for select to anon, authenticated using (status = 'published' or public.is_label_admin());

drop policy if exists "Admins manage releases" on public.releases;
create policy "Admins manage releases" on public.releases
for all to authenticated using (public.is_label_admin()) with check (public.is_label_admin());

drop policy if exists "Visitors can send contact messages" on public.contact_messages;
create policy "Visitors can send contact messages" on public.contact_messages
for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120
  and length(trim(email)) between 5 and 254
  and length(trim(message)) between 5 and 5000
);

drop policy if exists "Admins read contact messages" on public.contact_messages;
create policy "Admins read contact messages" on public.contact_messages
for select to authenticated using (public.is_label_admin());

-- Après avoir créé le compte du fondateur dans Authentication > Users,
-- remplacer l'UUID ci-dessous par son User UID puis exécuter :
-- insert into public.user_roles (user_id, role)
-- values ('UUID_DU_COMPTE_FONDATEUR', 'admin')
-- on conflict (user_id) do update set role = excluded.role;

-- Autorisations SQL complémentaires ; les politiques RLS ci-dessus restent obligatoires.
grant usage on schema public to anon, authenticated;
grant select on public.artists, public.releases to anon, authenticated;
grant insert, update, delete on public.artists, public.releases to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;
grant select on public.user_roles to authenticated;
grant execute on function public.is_label_admin() to anon, authenticated;
