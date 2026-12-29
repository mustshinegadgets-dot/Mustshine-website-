grant select on table public.models, public.units, public.unit_media, public.unit_marks to anon, authenticated;

drop policy if exists public_units on public.units;
create policy public_units on public.units
  for select to public
  using (status = 'available');

drop policy if exists public_media on public.unit_media;
create policy public_media on public.unit_media
  for select to public
  using (exists (select 1 from public.units u where u.id = unit_media.unit_id and u.status = 'available'));

drop policy if exists public_marks on public.unit_marks;
create policy public_marks on public.unit_marks
  for select to public
  using (exists (select 1 from public.units u where u.id = unit_marks.unit_id and u.status = 'available'));
