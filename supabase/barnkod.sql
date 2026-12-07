-- RUTIN: barnens koder gäller alltid. Klistra in i Supabase → SQL Editor och tryck Run.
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
