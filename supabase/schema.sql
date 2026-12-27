-- Accounts, synced data and friends. Safe to run again.
--
-- The tables live in a schema the web API cannot reach. The only way in is the functions below,
-- and each one works out who is calling from their sign-in, never from what they send.

create schema if not exists app;
revoke all on schema app from public;

create table if not exists app.people (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(name) between 1 and 30),
  joined timestamptz not null default now()
);

-- Everything a person logs. Nobody else can ever read this.
create table if not exists app.docs (
  person uuid not null references auth.users on delete cascade,
  id text not null check (id = 'settings' or id ~ '^\d{4}-\d{2}-\d{2}$'),
  data jsonb not null,
  primary key (person, id)
);

-- What a person's friends see: recent days, already stripped of anything they hide.
create table if not exists app.shared_days (
  person uuid not null references app.people on delete cascade,
  day date not null,
  data jsonb not null,
  primary key (person, day)
);

create table if not exists app.friends (
  asker uuid not null references app.people on delete cascade,
  asked uuid not null references app.people on delete cascade,
  accepted boolean not null default false,
  since timestamptz not null default now(),
  primary key (asker, asked),
  check (asker <> asked)
);
create unique index if not exists one_row_per_pair on app.friends (least(asker, asked), greatest(asker, asked));
create index if not exists friends_asked on app.friends (asked);

-- A second lock: even if the schema were exposed by mistake, no row would be readable.
alter table app.people enable row level security;
alter table app.docs enable row level security;
alter table app.shared_days enable row level security;
alter table app.friends enable row level security;

create or replace function app.caller() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '28000'; end if;
  return auth.uid();
end $$;

-- ---- Profile ----

create or replace function public.get_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', id, 'username', username, 'name', name) from app.people where id = app.caller()
$$;

create or replace function public.set_me(username text, name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  insert into app.people as p (id, username, name)
  values (app.caller(), lower(trim(set_me.username)), trim(set_me.name))
  on conflict (id) do update set username = excluded.username, name = excluded.name;
  return public.get_me();
end $$;

create or replace function public.delete_me() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = app.caller()
$$;

-- ---- The person's own data ----

create or replace function public.get_docs() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(id, data), '{}') from app.docs where person = app.caller()
$$;

-- Newest wins, key by key, the same way the app merges two devices.
create or replace function app.merge_doc(a jsonb, b jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, case
    when a -> k is null then b -> k
    when b -> k is null then a -> k
    when (b -> k ->> 'at')::numeric > (a -> k ->> 'at')::numeric then b -> k
    else a -> k end), '{}')
  from (select jsonb_object_keys(a) k union select jsonb_object_keys(b)) keys
$$;

create or replace function public.save_docs(docs jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := app.caller();
begin
  if exists (select from jsonb_each(docs) d, jsonb_each(d.value) e where jsonb_typeof(e.value -> 'at') is distinct from 'number') then
    raise exception 'bad entry' using errcode = '22023';
  end if;
  insert into app.docs as d (person, id, data)
  select me, key, value from jsonb_each(docs)
  order by key
  on conflict (person, id) do update set data = app.merge_doc(d.data, excluded.data);
  if (select count(*) > 4000 or sum(pg_column_size(data)) > 20000000 or max(pg_column_size(data)) > 200000 from app.docs where person = me) then
    raise exception 'too much data' using errcode = '54000';
  end if;
end $$;

-- ---- Friends ----

-- Replaces everything the caller shares, so hiding something also takes it off earlier days.
create or replace function public.share_days(days jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := app.caller();
begin
  if pg_column_size(days) > 200000 then raise exception 'too much data' using errcode = '54000'; end if;
  perform from app.people where id = me for update; -- one at a time per person
  delete from app.shared_days where person = me;
  insert into app.shared_days (person, day, data)
  select me, key::date, value from jsonb_each(days)
  where key::date between current_date - 40 and current_date + 2;
end $$;

create or replace function public.get_friends() returns jsonb
language sql stable security definer set search_path = '' as $$
  with pairs as (
    select case when asker = app.caller() then asked else asker end as id, asker = app.caller() as mine, accepted, since
    from app.friends where app.caller() in (asker, asked)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'username', p.username, 'name', p.name,
    'status', case when f.accepted then 'friend' when f.mine then 'sent' else 'asks' end,
    'days', case when f.accepted then (
      select coalesce(jsonb_object_agg(s.day, s.data), '{}') from app.shared_days s
      where s.person = p.id and s.day >= current_date - 8
    ) else '{}' end
  ) order by f.since, p.id), '[]')
  from pairs f join app.people p using (id)
$$;

-- 'sent', 'friend' (they had already asked) or 'nobody'.
create or replace function public.ask_friend(username text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := app.caller();
  them uuid := (select id from app.people p where p.username = lower(trim(leading '@' from trim(ask_friend.username))));
begin
  if them is null or them = me then return 'nobody'; end if;
  update app.friends set accepted = true, since = now() where asker = them and asked = me and not accepted;
  if exists (select from app.friends where accepted and ((asker = me and asked = them) or (asker = them and asked = me))) then return 'friend'; end if;
  if (select count(*) from app.friends where asker = me and not accepted) >= 50 then
    raise exception 'too many requests waiting' using errcode = '54000';
  end if;
  insert into app.friends (asker, asked) values (me, them) on conflict do nothing;
  return 'sent';
end $$;

create or replace function public.accept_friend(person uuid) returns void
language sql security definer set search_path = '' as $$
  update app.friends set accepted = true, since = now() where asker = person and asked = app.caller() and not accepted
$$;

-- Turns down a request, takes one back, or ends a friendship.
create or replace function public.remove_friend(person uuid) returns void
language sql security definer set search_path = '' as $$
  delete from app.friends where (asker = person and asked = app.caller()) or (asker = app.caller() and asked = person)
$$;

-- Signed-in people only.
do $$
declare f regprocedure;
begin
  foreach f in array array[
    'public.get_me()', 'public.set_me(text,text)', 'public.delete_me()', 'public.get_docs()', 'public.save_docs(jsonb)',
    'public.share_days(jsonb)', 'public.get_friends()', 'public.ask_friend(text)', 'public.accept_friend(uuid)', 'public.remove_friend(uuid)'
  ]::regprocedure[] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
revoke all on all functions in schema app from public;
