-- Add structured fields to the existing exact-unit catalogue. Existing records
-- keep their current prices and availability; new drafts stay private.
alter table public.units
  add column if not exists publication_status text not null default 'draft',
  add column if not exists base_price_naira bigint,
  add column if not exists markup_naira bigint not null default 50000,
  add column if not exists fixed_price_exception boolean not null default false,
  add column if not exists variant text,
  add column if not exists ram text,
  add column if not exists description text,
  add column if not exists attributes text[] not null default '{}',
  add column if not exists issues text[] not null default '{}',
  add column if not exists device_identifier text,
  add column if not exists admin_note text,
  add column if not exists inventory_key text;

alter table public.units drop constraint if exists units_publication_status_check;
alter table public.units add constraint units_publication_status_check
  check (publication_status in ('draft', 'published'));
create unique index if not exists units_inventory_key_unique on public.units (inventory_key) where inventory_key is not null;
create index if not exists units_public_catalog_idx on public.units (status, publication_status, updated_at desc);
create index if not exists units_catalog_condition_idx on public.units (condition);
create index if not exists units_catalog_price_idx on public.units (price_naira);

alter table public.unit_media
  add column if not exists is_primary boolean not null default false,
  add column if not exists description text,
  add column if not exists source_url text,
  add column if not exists source_name text,
  add column if not exists licence_note text;
create index if not exists unit_media_order_idx on public.unit_media (unit_id, sort);

-- Keep the existing public read model and restrict it to deliberately published,
-- available inventory. Existing available listings with evidence are preserved.
update public.units u set publication_status = 'published'
where u.status = 'available'
  and u.condition is not null
  and u.price_naira is not null
  and exists (select 1 from public.unit_media m where m.unit_id = u.id);

-- Keep the existing administrator policies intact. RLS is enabled on the
-- existing catalogue tables; existing staff policies continue to govern writes.
alter table public.models enable row level security;
alter table public.units enable row level security;
alter table public.unit_media enable row level security;
alter table public.unit_marks enable row level security;
alter table public.unit_private enable row level security;

drop policy if exists public_models on public.models;
drop policy if exists public_units on public.units;
drop policy if exists public_media on public.unit_media;
drop policy if exists public_marks on public.unit_marks;
create policy public_models on public.models for select to public
  using (exists (select 1 from public.units u where u.model_id = models.id and u.status = 'available' and u.publication_status = 'published'));
create policy public_units on public.units for select to public
  using (status = 'available' and publication_status = 'published');
create policy public_media on public.unit_media for select to public
  using (exists (select 1 from public.units u where u.id = unit_media.unit_id and u.status = 'available' and u.publication_status = 'published'));
create policy public_marks on public.unit_marks for select to public
  using (exists (select 1 from public.units u where u.id = unit_marks.unit_id and u.status = 'available' and u.publication_status = 'published'));
grant select on public.models, public.units, public.unit_media, public.unit_marks to anon, authenticated;
grant insert, update, delete on public.models, public.units, public.unit_media, public.unit_marks, public.unit_private to authenticated;
grant select on public.unit_private to authenticated;
revoke insert, update, delete on public.models, public.units, public.unit_media, public.unit_marks, public.unit_private from anon, public;
-- Anon receives only the exact public device fields. Cost, markup, inventory keys,
-- private notes, and identifiers remain available only to authenticated staff.
revoke select on public.units from anon, public;
grant select (id, ref, model_id, publication_status, condition, status, price_naira, storage, colour, battery_health, description,
  variant, ram, attributes, issues, parts_history, test_results, checked_at, updated_at)
  on public.units to anon;
revoke select on public.models from anon, public;
grant select (id, brand, name, category) on public.models to anon;

-- Signed public image URLs can be created for published units. Existing
-- administrator storage policies continue to govern upload and object management.
drop policy if exists public_unit_media_objects on storage.objects;
create policy public_unit_media_objects on storage.objects for select to public
  using (bucket_id = 'unit-media' and exists (
    select 1 from public.unit_media m join public.units u on u.id = m.unit_id
    where m.path = storage.objects.name and u.status = 'available' and u.publication_status = 'published'
  ));
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;
revoke insert, update, delete on storage.objects from anon, public;

-- PostgreSQL is the pricing authority. Client-provided totals are overwritten
-- from base + markup, and the named 12 Pro exception is pinned to ₦300,000.

create or replace function public.apply_unit_price_and_validate_publication()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  model_brand text;
  model_name text;
begin
  if new.fixed_price_exception then
    select brand, name into model_brand, model_name from public.models where id = new.model_id;
    if lower(coalesce(model_brand, '')) <> 'apple'
      or lower(coalesce(model_name, '')) <> 'iphone 12 pro'
      or upper(coalesce(new.storage, '')) <> '128GB'
      or not ('IDM' = any(coalesce(new.attributes, '{}'::text[]))) then
      raise exception 'The fixed price exception is only valid for Apple iPhone 12 Pro 128GB with the IDM attribute.';
    end if;
    new.base_price_naira := null;
    new.markup_naira := 0;
    new.price_naira := 300000;
  elsif new.base_price_naira is not null then
    if new.base_price_naira < 0 then raise exception 'Base price cannot be negative.'; end if;
    if coalesce(new.markup_naira, 0) < 50000 then raise exception 'Ordinary device markup must be at least ₦50,000.'; end if;
    new.price_naira := new.base_price_naira + new.markup_naira;
  elsif tg_op = 'INSERT' then
    raise exception 'A new ordinary device requires a supplied base price and a markup of at least ₦50,000.';
  end if;

  if new.publication_status = 'published' then
    if new.status <> 'available' then raise exception 'Only available devices can be published.'; end if;
    if not exists (select 1 from public.models m where m.id = new.model_id and nullif(trim(m.brand), '') is not null and nullif(trim(m.name), '') is not null) then
      raise exception 'A brand and model are required before publishing.';
    end if;
    if nullif(trim(new.condition), '') is null then raise exception 'Confirm the device condition before publishing.'; end if;
    if new.price_naira is null or new.price_naira <= 0 then raise exception 'A customer-facing price is required before publishing.'; end if;
    if not exists (select 1 from public.unit_media m where m.unit_id = new.id) then raise exception 'Add at least one device photograph before publishing.'; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apply_unit_price_and_validate_publication on public.units;
create trigger apply_unit_price_and_validate_publication
before insert or update on public.units
for each row execute function public.apply_unit_price_and_validate_publication();

-- The five owner-supplied records are seeded as drafts only. Missing conditions
-- and images are intentionally left for administrator confirmation.
insert into public.models (brand, name, category) values
  ('Apple', 'iPhone 15 Pro', 'phone'), ('Apple', 'iPhone 15', 'phone'),
  ('Apple', 'iPhone 16', 'phone'), ('Apple', 'iPhone 17', 'phone'), ('Apple', 'iPhone 12 Pro', 'phone')
on conflict (brand, name) do nothing;

insert into public.units (
  model_id, condition, status, publication_status, price_naira, base_price_naira, markup_naira,
  storage, colour, attributes, issues, device_identifier, admin_note, inventory_key, fixed_price_exception
)
select m.id, v.condition, 'available', 'draft', v.price_naira, v.base_price_naira, v.markup_naira,
  v.storage, v.colour, v.attributes, v.issues, v.device_identifier, v.admin_note, v.inventory_key, v.fixed_price_exception
from (values
  ('iPhone 15 Pro', null::text, 520000::bigint, 50000::bigint, '128GB', null::text, array['Physical SIM','eSIM','SIM unlocked']::text[], array['No Face ID']::text[], null::text, null::text, 'owner-initial:iphone-15-pro-128', false),
  ('iPhone 15', null::text, 550000::bigint, 50000::bigint, '128GB', null::text, array['Physical SIM','eSIM','SIM unlocked']::text[], '{}'::text[], null::text, null::text, 'owner-initial:iphone-15-128', false),
  ('iPhone 16', 'Open Box', 770000::bigint, 50000::bigint, '128GB', null::text, array['Physical SIM','eSIM','SIM unlocked']::text[], '{}'::text[], null::text, 'Supplier-reported colour is Pink; confirm the physical unit before publishing.'::text, 'owner-initial:iphone-16-128', false),
  ('iPhone 17', 'Open Box', 950000::bigint, 50000::bigint, '256GB', null::text, array['eSIM','SIM unlocked']::text[], '{}'::text[], 'BH99', null::text, 'owner-initial:iphone-17-256', false),
  ('iPhone 12 Pro', null::text, null::bigint, 0::bigint, '128GB', null::text, array['IDM']::text[], '{}'::text[], null::text, null::text, 'owner-initial:iphone-12-pro-128-idm', true)
) as v(model_name, condition, base_price_naira, markup_naira, storage, colour, attributes, issues, device_identifier, admin_note, inventory_key, fixed_price_exception)
join public.models m on m.brand = 'Apple' and m.name = v.model_name
on conflict (inventory_key) where inventory_key is not null do nothing;
