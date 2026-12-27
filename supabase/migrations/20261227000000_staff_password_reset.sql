create table if not exists public.staff_password_reset_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts between 0 and 5),
  consumed_at timestamptz
);

alter table public.staff_password_reset_sessions enable row level security;
revoke all on public.staff_password_reset_sessions from public, anon, authenticated;
grant all on public.staff_password_reset_sessions to service_role;

create table if not exists public.staff_password_reset_rate_limit (
  singleton boolean primary key default true check (singleton),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0,
  last_requested_at timestamptz
);

alter table public.staff_password_reset_rate_limit enable row level security;
revoke all on public.staff_password_reset_rate_limit from public, anon, authenticated;
grant all on public.staff_password_reset_rate_limit to service_role;

insert into public.staff_password_reset_rate_limit (singleton)
values (true)
on conflict (singleton) do nothing;

create or replace function public.reserve_staff_password_reset()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  reserved boolean := false;
begin
  update public.staff_password_reset_rate_limit
  set window_started_at = case
        when window_started_at <= now() - interval '1 day' then now()
        else window_started_at
      end,
      request_count = case
        when window_started_at <= now() - interval '1 day' then 1
        else request_count + 1
      end,
      last_requested_at = now()
  where singleton = true
    and (last_requested_at is null or last_requested_at <= now() - interval '1 minute')
    and (window_started_at <= now() - interval '1 day' or request_count < 10)
  returning true into reserved;

  return coalesce(reserved, false);
end;
$$;

create or replace function public.register_staff_password_reset_attempt(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  registered boolean := false;
begin
  update public.staff_password_reset_sessions
  set attempts = attempts + 1
  where token_hash = p_token_hash
    and consumed_at is null
    and expires_at > now()
    and attempts < 5
  returning true into registered;

  return coalesce(registered, false);
end;
$$;

create or replace function public.consume_staff_password_reset(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  consumed boolean := false;
begin
  update public.staff_password_reset_sessions
  set consumed_at = now()
  where token_hash = p_token_hash
    and consumed_at is null
    and expires_at > now()
    and attempts between 1 and 5
  returning true into consumed;

  return coalesce(consumed, false);
end;
$$;

revoke all on function public.reserve_staff_password_reset() from public, anon, authenticated;
revoke all on function public.register_staff_password_reset_attempt(text) from public, anon, authenticated;
revoke all on function public.consume_staff_password_reset(text) from public, anon, authenticated;
grant execute on function public.reserve_staff_password_reset() to service_role;
grant execute on function public.register_staff_password_reset_attempt(text) to service_role;
grant execute on function public.consume_staff_password_reset(text) to service_role;
