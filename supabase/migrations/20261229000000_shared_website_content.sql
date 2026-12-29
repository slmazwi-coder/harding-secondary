create table if not exists public.website_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.website_content enable row level security;

revoke all on public.website_content from public, anon, authenticated;
grant select on public.website_content to anon, authenticated;
grant insert, update on public.website_content to authenticated;

create policy "Website content is publicly readable"
  on public.website_content
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated staff can publish website content"
  on public.website_content
  for all
  to authenticated
  using (true)
  with check (true);
