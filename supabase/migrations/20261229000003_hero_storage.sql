insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'website-assets',
  'website-assets',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Website assets are publicly readable" on storage.objects;
create policy "Website assets are publicly readable"
  on storage.objects
  for select
  to public
  using (bucket_id = 'website-assets');

drop policy if exists "Authenticated staff can upload website assets" on storage.objects;
create policy "Authenticated staff can upload website assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'website-assets');

drop policy if exists "Authenticated staff can update website assets" on storage.objects;
create policy "Authenticated staff can update website assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'website-assets')
  with check (bucket_id = 'website-assets');

drop policy if exists "Authenticated staff can delete website assets" on storage.objects;
create policy "Authenticated staff can delete website assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'website-assets');
