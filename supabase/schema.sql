-- RUTIN: databasen. Klistra in allt i Supabase → SQL Editor och tryck Run.
-- Varje familj ser bara sin egen data (Row Level Security).

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Familjen',
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  family_id uuid not null references public.families on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('adult','child')),
  label text not null default '',
  created_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table if not exists public.invites (
  code text primary key,
  family_id uuid not null references public.families on delete cascade,
  role text not null check (role in ('adult','child')),
  label text not null default '',
  created_by uuid references auth.users on delete set null default auth.uid(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references auth.users on delete set null,
  used_at timestamptz
);

-- All appdata: en rad per post, samma upplägg som i dagens RUTIN (samling + id + innehåll)
create table if not exists public.docs (
  family_id uuid not null references public.families on delete cascade,
  coll text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (family_id, coll, id)
);

-- Hjälpfunktioner (körs med utökade rättigheter men kollar alltid vem som frågar)
create or replace function public.is_member(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where family_id = fid and user_id = auth.uid())
$$;

create or replace function public.is_adult(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where family_id = fid and user_id = auth.uid() and role = 'adult')
$$;

alter table public.families enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;
alter table public.docs enable row level security;

drop policy if exists fam_read on public.families;
create policy fam_read on public.families for select using (public.is_member(id));
drop policy if exists fam_rename on public.families;
create policy fam_rename on public.families for update using (public.is_adult(id));

drop policy if exists mem_read on public.members;
create policy mem_read on public.members for select using (public.is_member(family_id));
drop policy if exists mem_remove on public.members;
create policy mem_remove on public.members for delete using (public.is_adult(family_id) or user_id = auth.uid());

drop policy if exists inv_read on public.invites;
create policy inv_read on public.invites for select using (public.is_adult(family_id));
drop policy if exists inv_remove on public.invites;
create policy inv_remove on public.invites for delete using (public.is_adult(family_id));

drop policy if exists docs_all on public.docs;
create policy docs_all on public.docs for all
  using (public.is_member(family_id)) with check (public.is_member(family_id));

-- Skapa en familj (den som skapar blir vuxen i familjen)
create or replace function public.create_family(fam_name text, my_label text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare fid uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) then raise exception 'anonymous'; end if;
  insert into families (name, created_by) values (coalesce(nullif(trim(fam_name), ''), 'Familjen'), auth.uid()) returning id into fid;
  insert into members (family_id, user_id, role, label) values (fid, auth.uid(), 'adult', coalesce(my_label, ''));
  return fid;
end $$;

-- Skapa en inbjudningskod (bara vuxna). 6 tecken utan förväxlingsbara tecken.
create or replace function public.create_invite(fid uuid, inv_role text, inv_label text default '')
returns text language plpgsql security definer set search_path = public as $$
declare c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if not is_adult(fid) then raise exception 'not_allowed'; end if;
  if inv_role not in ('adult','child') then raise exception 'bad_role'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(alphabet, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1); end loop;
    exit when not exists (select 1 from invites where code = c);
  end loop;
  insert into invites (code, family_id, role, label) values (c, fid, inv_role, coalesce(inv_label, ''));
  return c;
end $$;

-- Använd en kod: kopplar den inloggade (vuxen med konto, eller barnets telefon) till familjen
create or replace function public.redeem_invite(inv_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare inv invites; anon boolean;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into inv from invites where code = upper(replace(trim(inv_code), ' ', '')) for update;
  if inv.code is null then raise exception 'bad_code'; end if;
  -- Barnkoder är barnets egna och kan användas igen (om telefonen tappar kopplingen)
  if inv.role = 'adult' and inv.used_at is not null then raise exception 'used_code'; end if;
  if inv.role = 'adult' and inv.expires_at < now() then raise exception 'old_code'; end if;
  anon := coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false);
  if inv.role = 'adult' and anon then raise exception 'needs_account'; end if;
  insert into members (family_id, user_id, role, label) values (inv.family_id, auth.uid(), inv.role, inv.label)
    on conflict (family_id, user_id) do update set role = excluded.role, label = excluded.label;
  update invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return inv.family_id;
end $$;

-- Slå ihop ändringar i en post (används av appen när en del av en post ändras)
create or replace function public.doc_patch(fid uuid, c text, doc_id text, patch jsonb)
returns void language plpgsql security invoker set search_path = public as $$
begin
  update docs set data = data || patch, updated_at = now() where family_id = fid and coll = c and id = doc_id;
end $$;

-- Radera hela familjen och all data (bara vuxna)
create or replace function public.delete_family(fid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_adult(fid) then raise exception 'not_allowed'; end if;
  delete from families where id = fid;
end $$;

revoke all on function public.create_family(text, text) from public, anon;
revoke all on function public.create_invite(uuid, text, text) from public, anon;
revoke all on function public.redeem_invite(text) from public, anon;
revoke all on function public.delete_family(uuid) from public, anon;
grant execute on function public.create_family(text, text) to authenticated;
grant execute on function public.create_invite(uuid, text, text) to authenticated;
grant execute on function public.redeem_invite(text) to authenticated;
grant execute on function public.delete_family(uuid) to authenticated;
grant execute on function public.doc_patch(uuid, text, text, jsonb) to authenticated;
grant select, update on public.families to authenticated;
grant select, delete on public.members to authenticated;
grant select, delete on public.invites to authenticated;
grant select, insert, update, delete on public.docs to authenticated;

-- Live-uppdateringar mellan telefonerna
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
