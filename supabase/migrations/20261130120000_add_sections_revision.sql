-- Optimistic concurrency guard for the JSONB sections payload.
-- The application reads this value before writing and only updates the row when it still matches.

alter table public.site_configurations
  add column if not exists revision integer not null default 0;
