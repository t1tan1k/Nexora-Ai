-- Nexora AI update: plans with real limits + admin tools.
-- Run ONCE in Supabase → SQL Editor, after setup.sql. Safe to run again.
-- Adds: daily usage counters, consume_usage() for the chat server, cancel_plan() for the pricing page,
-- blocking users, giving plans, usage statistics, read/unread contact messages and a site-wide notice.

-- ---------------------------------------------------------------------------------------------
-- Admin tools: blocking users, giving plans, usage statistics, read/unread messages, site notice.
-- ---------------------------------------------------------------------------------------------

alter table public.profiles add column if not exists is_blocked boolean not null default false;
alter table public.contact_messages add column if not exists is_read boolean not null default false;

-- Users still cannot change their own plan, admin flag or block; admins can (through the functions below).
create or replace function public.guard_profile_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    new.is_admin := old.is_admin;
    new.is_blocked := old.is_blocked;
    new.plan := old.plan;
    new.plan_until := old.plan_until;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

-- Give a user a plan: free, or pro / team for p_days days (null = no end date).
create or replace function public.admin_set_plan(p_user uuid, p_plan text, p_days int default 30)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if p_plan not in ('free', 'pro', 'team') then
    raise exception 'bad_plan';
  end if;
  update public.profiles
    set plan = p_plan,
        plan_until = case when p_plan = 'free' or p_days is null then null else now() + make_interval(days => greatest(1, least(p_days, 3650))) end
    where id = p_user;
end;
$$;

-- Turn the admin or blocked flag on or off. An admin cannot remove their own admin rights or block themselves.
create or replace function public.admin_set_flag(p_user uuid, p_flag text, p_value boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if p_user = (select auth.uid()) and not p_value then
    raise exception 'not_yourself';
  end if;
  if p_user = (select auth.uid()) and p_flag = 'blocked' then
    raise exception 'not_yourself';
  end if;
  if p_flag = 'admin' then
    update public.profiles set is_admin = p_value where id = p_user;
  elsif p_flag = 'blocked' then
    update public.profiles set is_blocked = p_value where id = p_user;
  else
    raise exception 'bad_flag';
  end if;
end;
$$;

-- Chat usage for the admin panel: today, day by day, the most active users and how many are on each plan.
create or replace function public.admin_usage(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_since date := v_today - (greatest(1, least(p_days, 365)) - 1);
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  return jsonb_build_object(
    'today_messages', (select coalesce(sum(messages), 0) from public.usage_daily where day = v_today),
    'today_images', (select coalesce(sum(images), 0) from public.usage_daily where day = v_today),
    'active_today', (select count(*) from public.usage_daily where day = v_today and messages > 0),
    'period_messages', (select coalesce(sum(messages), 0) from public.usage_daily where day >= v_since),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', g.day, 'messages', coalesce(u.m, 0), 'images', coalesce(u.i, 0)) order by g.day), '[]'::jsonb)
      from generate_series(v_since, v_today, interval '1 day') as g(day)
      left join (select day, sum(messages) as m, sum(images) as i from public.usage_daily where day >= v_since group by day) u on u.day = g.day::date
    ),
    'top_users', (
      select coalesce(jsonb_agg(t order by t.messages desc), '[]'::jsonb)
      from (
        select p.id, p.email, p.name, sum(u.messages) as messages, sum(u.images) as images
        from public.usage_daily u join public.profiles p on p.id = u.user_id
        where u.day >= v_since
        group by p.id, p.email, p.name
        order by sum(u.messages) desc
        limit 8
      ) t
    ),
    'plans', (
      select jsonb_build_object(
        'free', count(*) filter (where not (plan in ('pro', 'team') and (plan_until is null or plan_until > now()))),
        'pro', count(*) filter (where plan = 'pro' and (plan_until is null or plan_until > now())),
        'team', count(*) filter (where plan = 'team' and (plan_until is null or plan_until > now())),
        'blocked', count(*) filter (where is_blocked)
      )
      from public.profiles
    )
  );
end;
$$;

-- Admins can mark contact messages as read.
drop policy if exists "admins update contact messages" on public.contact_messages;
create policy "admins update contact messages" on public.contact_messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- A notice shown at the top of the site for everyone (one row).
create table if not exists public.site_notice (
  id int primary key default 1 check (id = 1),
  text text not null default '' check (char_length(text) <= 300),
  tone text not null default 'info' check (tone in ('info', 'success', 'warning')),
  active boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.site_notice (id) values (1) on conflict (id) do nothing;
alter table public.site_notice enable row level security;
drop policy if exists "anyone reads the notice" on public.site_notice;
create policy "anyone reads the notice" on public.site_notice for select to anon, authenticated using (true);

create or replace function public.admin_set_notice(p_text text, p_tone text, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  update public.site_notice
    set text = left(coalesce(p_text, ''), 300), tone = coalesce(nullif(p_tone, ''), 'info'), active = coalesce(p_active, false), updated_at = now()
    where id = 1;
end;
$$;

revoke execute on function public.admin_set_plan(uuid, text, int) from public, anon;
revoke execute on function public.admin_set_flag(uuid, text, boolean) from public, anon;
revoke execute on function public.admin_usage(int) from public, anon;
revoke execute on function public.admin_set_notice(text, text, boolean) from public, anon;
grant execute on function public.admin_set_plan(uuid, text, int) to authenticated;
grant execute on function public.admin_set_flag(uuid, text, boolean) to authenticated;
grant execute on function public.admin_usage(int) to authenticated;
grant execute on function public.admin_set_notice(text, text, boolean) to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Plans: daily limits
-- ---------------------------------------------------------------------------------------------


create table if not exists public.usage_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  messages int not null default 0,
  images int not null default 0,
  primary key (user_id, day)
);
alter table public.usage_daily enable row level security;

drop policy if exists "own usage or admin can read" on public.usage_daily;
create policy "own usage or admin can read" on public.usage_daily for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
-- No insert/update policies: only consume_usage() (security definer) writes here.

-- The plan in force now: a paid plan whose time ran out counts as free.
create or replace function public.current_plan()
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p.plan in ('pro', 'team') and (p.plan_until is null or p.plan_until > now()) then p.plan
    else 'free' end
  from public.profiles p where p.id = (select auth.uid());
$$;

-- Called by the chat server for every question (with the user's own login token).
-- Counts the message and its pictures for today and says whether the plan allows it.
-- Limits match src/data/plans.js: free 30 messages + 3 pictures a day, pro 30 pictures, team 150 pictures.
create or replace function public.consume_usage(p_images int default 0)
returns json language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_plan text;
  v_msg_limit int;
  v_img_limit int;
  v_row public.usage_daily;
  v_today date := (now() at time zone 'utc')::date;
  v_images int := greatest(0, least(coalesce(p_images, 0), 10));
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  if coalesce((select p.is_blocked from public.profiles p where p.id = v_uid), false) then
    return json_build_object('allowed', false, 'reason', 'blocked', 'plan', 'free', 'messages', 0, 'images', 0);
  end if;
  v_plan := coalesce(public.current_plan(), 'free');
  v_msg_limit := case v_plan when 'free' then 30 else null end;
  v_img_limit := case v_plan when 'free' then 3 when 'pro' then 30 else 150 end;

  insert into public.usage_daily (user_id, day) values (v_uid, v_today)
    on conflict (user_id, day) do nothing;
  select * into v_row from public.usage_daily where user_id = v_uid and day = v_today for update;

  if v_msg_limit is not null and v_row.messages >= v_msg_limit then
    return json_build_object('allowed', false, 'reason', 'messages', 'plan', v_plan, 'messages', v_row.messages, 'images', v_row.images);
  end if;
  if v_images > 0 and v_row.images + v_images > v_img_limit then
    return json_build_object('allowed', false, 'reason', 'images', 'plan', v_plan, 'messages', v_row.messages, 'images', v_row.images);
  end if;

  update public.usage_daily set messages = messages + 1, images = images + v_images
    where user_id = v_uid and day = v_today
    returning * into v_row;
  return json_build_object('allowed', true, 'plan', v_plan, 'messages', v_row.messages, 'images', v_row.images);
end;
$$;

-- Today's usage for the signed-in user (chat page counter).
create or replace function public.my_usage()
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'plan', coalesce(public.current_plan(), 'free'),
    'messages', coalesce(u.messages, 0),
    'images', coalesce(u.images, 0))
  from (select 1) one
  left join public.usage_daily u on u.user_id = (select auth.uid()) and u.day = (now() at time zone 'utc')::date;
$$;

-- Back to the free plan (cancel a paid plan).
create or replace function public.cancel_plan()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not_signed_in';
  end if;
  update public.profiles set plan = 'free', plan_until = null where id = (select auth.uid());
end;
$$;

revoke execute on function public.current_plan() from public, anon;
revoke execute on function public.consume_usage(int) from public, anon;
revoke execute on function public.my_usage() from public, anon;
revoke execute on function public.cancel_plan() from public, anon;
grant execute on function public.current_plan() to authenticated;
grant execute on function public.consume_usage(int) to authenticated;
grant execute on function public.my_usage() to authenticated;
grant execute on function public.cancel_plan() to authenticated;
