-- Nexora AI database. Run once in a NEW Supabase project: Dashboard → SQL Editor → paste → Run.
-- Creates the tables, security rules and functions the site needs (profiles, admin stats, test checkout, contact form).
-- After you sign up on the site, make yourself admin:
--   update public.profiles set is_admin = true where email = 'you@example.com';
-- Then run supabase/upgrade.sql (plan limits, usage counters, cancel plan, admin tools, site notice).

-- Profiles: one row per user, created automatically on sign-up.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '' check (char_length(name) <= 60),
  bio text not null default '' check (char_length(bio) <= 300),
  plan text not null default 'free' check (plan in ('free', 'pro', 'team')),
  plan_until timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

-- Anonymous visit log for the admin dashboard.
create table public.page_views (
  id bigint generated always as identity primary key,
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  user_id uuid references auth.users (id) on delete set null,
  path text not null check (char_length(path) between 1 and 200),
  referrer text check (char_length(referrer) <= 300),
  lang text check (char_length(lang) <= 5),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  created_at timestamptz not null default now()
);
create index page_views_created_at_idx on public.page_views (created_at desc);

-- Product events (chat messages, sign-ups, purchases).
create table public.events (
  id bigint generated always as identity primary key,
  type text not null check (type in ('chat_message', 'signup', 'login', 'purchase')),
  visitor_id text check (char_length(visitor_id) <= 64),
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index events_created_at_idx on public.events (created_at desc);

-- Test-mode orders (no real money is taken).
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null check (plan in ('pro', 'team')),
  period text not null check (period in ('monthly', 'yearly')),
  amount numeric(10, 2) not null,
  method text not null check (method in ('card', 'qr')),
  status text not null default 'test_paid',
  created_at timestamptz not null default now()
);

-- Messages from the contact page.
create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  message text not null check (char_length(message) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- Is the current user an admin? security definer so RLS policies can call it without recursion.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false);
$$;

-- New user -> profile row + signup event.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)), 60));
  insert into public.events (type, user_id) values ('signup', new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Signed-in users may only change their own name and bio (not plan or admin flag).
-- Trusted functions (security definer) and the dashboard may still change everything.
create or replace function public.guard_profile_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    new.is_admin := old.is_admin;
    new.plan := old.plan;
    new.plan_until := old.plan_until;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Test checkout: records the order and switches the plan. Prices match the pricing page.
create or replace function public.activate_test_plan(p_plan text, p_period text, p_method text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare
  v_amount numeric;
  v_order public.orders;
begin
  if (select auth.uid()) is null then
    raise exception 'not_signed_in';
  end if;
  v_amount := case
    when p_plan = 'pro' and p_period = 'monthly' then 12
    when p_plan = 'pro' and p_period = 'yearly' then 108
    when p_plan = 'team' and p_period = 'monthly' then 29
    when p_plan = 'team' and p_period = 'yearly' then 276
    else null end;
  if v_amount is null or p_method not in ('card', 'qr') then
    raise exception 'bad_plan';
  end if;
  insert into public.orders (user_id, plan, period, amount, method)
  values ((select auth.uid()), p_plan, p_period, v_amount, p_method)
  returning * into v_order;
  update public.profiles
     set plan = p_plan,
         plan_until = now() + case when p_period = 'yearly' then interval '1 year' else interval '1 month' end
   where id = (select auth.uid());
  insert into public.events (type, user_id) values ('purchase', (select auth.uid()));
  return v_order;
end;
$$;

-- Marks the signed-in user as seen now (called once per visit).
create or replace function public.touch_last_seen()
returns void language sql security definer set search_path = '' as $$
  update public.profiles set last_seen_at = now() where id = (select auth.uid());
$$;

-- At most 5 contact messages per email per hour.
create or replace function public.contact_rate_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.contact_messages
      where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;
create trigger contact_rate_limit before insert on public.contact_messages
  for each row execute function public.contact_rate_limit();

-- Everything the admin dashboard shows, in one call. Refuses non-admins.
create or replace function public.admin_stats(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_since timestamptz := date_trunc('day', now()) - make_interval(days => greatest(1, least(p_days, 365)) - 1);
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  select jsonb_build_object(
    'views_total', (select count(*) from public.page_views),
    'views_today', (select count(*) from public.page_views where created_at >= date_trunc('day', now())),
    'visitors_total', (select count(distinct visitor_id) from public.page_views),
    'visitors_today', (select count(distinct visitor_id) from public.page_views where created_at >= date_trunc('day', now())),
    'visitors_period', (select count(distinct visitor_id) from public.page_views where created_at >= v_since),
    'online_now', (select count(distinct visitor_id) from public.page_views where created_at >= now() - interval '5 minutes'),
    'users_total', (select count(*) from public.profiles),
    'users_period', (select count(*) from public.profiles where created_at >= v_since),
    'paid_users', (select count(*) from public.profiles where plan <> 'free'),
    'chat_messages', (select count(*) from public.events where type = 'chat_message'),
    'chat_messages_period', (select count(*) from public.events where type = 'chat_message' and created_at >= v_since),
    'orders_total', (select count(*) from public.orders),
    'revenue_test', (select coalesce(sum(amount), 0) from public.orders),
    'messages_total', (select count(*) from public.contact_messages),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'views', d.views, 'visitors', d.visitors, 'signups', d.signups, 'chats', d.chats) order by d.day), '[]'::jsonb)
      from (
        select g.day::date as day,
          (select count(*) from public.page_views v where v.created_at >= g.day and v.created_at < g.day + interval '1 day') as views,
          (select count(distinct v.visitor_id) from public.page_views v where v.created_at >= g.day and v.created_at < g.day + interval '1 day') as visitors,
          (select count(*) from public.profiles p where p.created_at >= g.day and p.created_at < g.day + interval '1 day') as signups,
          (select count(*) from public.events e where e.type = 'chat_message' and e.created_at >= g.day and e.created_at < g.day + interval '1 day') as chats
        from generate_series(v_since, date_trunc('day', now()), interval '1 day') as g(day)
      ) d
    ),
    'top_pages', (
      select coalesce(jsonb_agg(jsonb_build_object('path', t.path, 'views', t.views) order by t.views desc), '[]'::jsonb)
      from (select path, count(*) as views from public.page_views where created_at >= v_since group by path order by views desc limit 8) t
    ),
    'devices', (
      select coalesce(jsonb_object_agg(coalesce(device, 'desktop'), n), '{}'::jsonb)
      from (select device, count(*) as n from public.page_views where created_at >= v_since group by device) t
    ),
    'langs', (
      select coalesce(jsonb_object_agg(coalesce(lang, '?'), n), '{}'::jsonb)
      from (select lang, count(*) as n from public.page_views where created_at >= v_since group by lang) t
    ),
    'referrers', (
      select coalesce(jsonb_agg(jsonb_build_object('referrer', t.referrer, 'views', t.views) order by t.views desc), '[]'::jsonb)
      from (select referrer, count(*) as views from public.page_views where created_at >= v_since and referrer is not null and referrer <> '' group by referrer order by views desc limit 6) t
    )
  ) into v_result;
  return v_result;
end;
$$;

-- Row level security
alter table public.profiles enable row level security;
alter table public.page_views enable row level security;
alter table public.events enable row level security;
alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;

create policy "own profile or admin can read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "own profile or admin can update" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

create policy "anyone can log a visit" on public.page_views for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "admins read visits" on public.page_views for select to authenticated
  using ((select public.is_admin()));

create policy "anyone can log a chat message" on public.events for insert to anon, authenticated
  with check (type = 'chat_message' and (user_id is null or user_id = (select auth.uid())));
create policy "admins read events" on public.events for select to authenticated
  using ((select public.is_admin()));

create policy "own orders or admin can read" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "anyone can send a contact message" on public.contact_messages for insert to anon, authenticated
  with check (true);
create policy "admins read contact messages" on public.contact_messages for select to authenticated
  using ((select public.is_admin()));
create policy "admins delete contact messages" on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));

-- Function permissions: only signed-in users may call these; trigger helpers are not callable through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
revoke execute on function public.contact_rate_limit() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.activate_test_plan(text, text, text) from public, anon;
revoke execute on function public.touch_last_seen() from public, anon;
revoke execute on function public.admin_stats(int) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.activate_test_plan(text, text, text) to authenticated;
grant execute on function public.touch_last_seen() to authenticated;
grant execute on function public.admin_stats(int) to authenticated;
