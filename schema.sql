-- WorkTalk personal use. Only explicitly enrolled, verified users have access.

create table public.worktalk_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  data jsonb not null default '{"book":[],"history":[]}'::jsonb
    check (jsonb_typeof(data) = 'object' and jsonb_typeof(data->'book') = 'array'
      and jsonb_typeof(data->'history') = 'array' and octet_length(data::text) <= 4000000)
);
alter table public.worktalk_profiles enable row level security;
revoke all on table public.worktalk_profiles from anon, authenticated, public;
grant select, update (data, revision) on public.worktalk_profiles to authenticated;
create policy "Read own learning records" on public.worktalk_profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Update own learning records" on public.worktalk_profiles
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create schema if not exists worktalk_private;
revoke all on schema worktalk_private from public,anon,authenticated;
create table worktalk_private.allowed_email (
  email text primary key check (email=lower(email))
);
revoke all on worktalk_private.allowed_email from public,anon,authenticated;
create function worktalk_private.enroll()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if not exists(select from worktalk_private.allowed_email where email=lower(new.email)) then
    raise exception 'This email is not enrolled';
  end if;
  if tg_op='INSERT' then
    insert into public.worktalk_profiles(user_id) values (new.id);
  end if;
  return new;
end;
$$;
revoke all on function worktalk_private.enroll() from public,anon,authenticated;
create trigger worktalk_guard_email after insert or update of email on auth.users
for each row execute function worktalk_private.enroll();
