do $$
begin
  create type public.user_role as enum ('admin', 'editor');
exception
  when duplicate_object then null;
end;
$$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email))),
  password_hash text not null check (
    password_hash ~ '^[$]2[aby][$]12[$][./A-Za-z0-9]{53}$'
  ),
  full_name text,
  role public.user_role not null default 'editor',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_email_lower_idx
  on public.users (lower(email));

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_id_idx
  on public.sessions (user_id);

create index if not exists sessions_expires_at_idx
  on public.sessions (expires_at);

create table if not exists public.login_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  ip inet,
  success boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists login_attempts_email_ip_time_idx
  on public.login_attempts (email, ip, created_at desc)
  where success = false;

create index if not exists login_attempts_created_at_idx
  on public.login_attempts (created_at desc);

create or replace function public.set_auth_user_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_auth_user_updated_at();

create or replace function public.reserve_login_attempt(
  p_email text,
  p_ip inet
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  failed_attempts integer;
  reserved_attempt_id bigint;
begin
  if p_email is null or pg_catalog.char_length(p_email) > 254 then
    raise exception 'Invalid login attempt key';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      p_email || ':' || coalesce(p_ip::text, 'unknown'),
      0
    )
  );

  delete from public.login_attempts
  where created_at < pg_catalog.now() - interval '30 days';

  select pg_catalog.count(*)::integer
    into failed_attempts
  from public.login_attempts
  where email = p_email
    and ip is not distinct from p_ip
    and success = false
    and created_at >= pg_catalog.now() - interval '15 minutes';

  if failed_attempts >= 5 then
    return null;
  end if;

  insert into public.login_attempts (email, ip, success)
  values (p_email, p_ip, false)
  returning id into reserved_attempt_id;

  return reserved_attempt_id;
end;
$$;

create or replace function public.complete_login_attempt(p_attempt_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.login_attempts
  set success = true
  where id = p_attempt_id
    and success = false;

  if not found then
    raise exception 'Login attempt could not be completed';
  end if;
end;
$$;

alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.login_attempts enable row level security;

revoke all on table public.users, public.sessions, public.login_attempts
  from public, anon, authenticated;
grant all on table public.users, public.sessions to service_role;

revoke all on function public.reserve_login_attempt(text, inet)
  from public, anon, authenticated;
revoke all on function public.complete_login_attempt(bigint)
  from public, anon, authenticated;
grant execute on function public.reserve_login_attempt(text, inet)
  to service_role;
grant execute on function public.complete_login_attempt(bigint)
  to service_role;
