create table if not exists public.password_reset_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  ip inet,
  created_at timestamptz not null default now()
);

create index if not exists password_reset_attempts_email_ip_time_idx
  on public.password_reset_attempts (email, ip, created_at desc);

create index if not exists password_reset_attempts_created_at_idx
  on public.password_reset_attempts (created_at desc);

create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists password_reset_tokens_user_id_idx
  on public.password_reset_tokens (user_id);

create index if not exists password_reset_tokens_expires_at_idx
  on public.password_reset_tokens (expires_at);

create or replace function public.reserve_password_reset_attempt(
  p_email text,
  p_ip inet
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  attempts_15_minutes integer;
  attempts_24_hours integer;
begin
  if p_email is null or pg_catalog.char_length(p_email) > 254 then
    raise exception 'Invalid password reset key';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'password-reset:' || p_email,
      0
    )
  );

  delete from public.password_reset_attempts
  where created_at < pg_catalog.now() - interval '30 days';

  select
    pg_catalog.count(*) filter (
      where created_at >= pg_catalog.now() - interval '15 minutes'
    )::integer,
    pg_catalog.count(*) filter (
      where created_at >= pg_catalog.now() - interval '24 hours'
    )::integer
  into attempts_15_minutes, attempts_24_hours
  from public.password_reset_attempts
  where email = p_email;

  if attempts_15_minutes >= 3 or attempts_24_hours >= 10 then
    return false;
  end if;

  insert into public.password_reset_attempts (email, ip)
  values (p_email, p_ip);

  return true;
end;
$$;

create or replace function public.issue_password_reset_token(
  p_user_id uuid,
  p_token_hash text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid password reset token';
  end if;

  delete from public.password_reset_tokens
  where user_id = p_user_id;

  insert into public.password_reset_tokens (user_id, token_hash, expires_at)
  values (
    p_user_id,
    p_token_hash,
    pg_catalog.now() + interval '30 minutes'
  );
end;
$$;

create or replace function public.complete_password_reset(
  p_token_hash text,
  p_password_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  reset_user_id uuid;
begin
  if p_token_hash !~ '^[a-f0-9]{64}$'
    or p_password_hash !~ '^[$]2[aby][$]12[$][./A-Za-z0-9]{53}$'
  then
    return false;
  end if;

  select user_id
    into reset_user_id
  from public.password_reset_tokens
  where token_hash = p_token_hash
    and used_at is null
    and expires_at > pg_catalog.now()
  for update;

  if reset_user_id is null then
    return false;
  end if;

  update public.users
  set password_hash = p_password_hash
  where id = reset_user_id
    and is_active = true;

  if not found then
    return false;
  end if;

  update public.password_reset_tokens
  set used_at = pg_catalog.now()
  where user_id = reset_user_id
    and used_at is null;

  delete from public.sessions
  where user_id = reset_user_id;

  return true;
end;
$$;

alter table public.password_reset_attempts enable row level security;
alter table public.password_reset_tokens enable row level security;

revoke all on table public.password_reset_attempts, public.password_reset_tokens
  from public, anon, authenticated;
grant all on table public.password_reset_tokens to service_role;

revoke all on function public.reserve_password_reset_attempt(text, inet)
  from public, anon, authenticated;
revoke all on function public.issue_password_reset_token(uuid, text)
  from public, anon, authenticated;
revoke all on function public.complete_password_reset(text, text)
  from public, anon, authenticated;
grant execute on function public.reserve_password_reset_attempt(text, inet)
  to service_role;
grant execute on function public.issue_password_reset_token(uuid, text)
  to service_role;
grant execute on function public.complete_password_reset(text, text)
  to service_role;
