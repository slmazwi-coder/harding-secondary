create table if not exists public.website_data (
  key text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.website_data enable row level security;

revoke all on public.website_data from public, anon, authenticated;
grant select on public.website_data to anon, authenticated;
grant insert, update on public.website_data to authenticated;

create policy "Website data is publicly readable"
  on public.website_data
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated staff can publish website data"
  on public.website_data
  for all
  to authenticated
  using (true)
  with check (true);
