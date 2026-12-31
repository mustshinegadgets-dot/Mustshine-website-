-- =============================================================================
-- MUSTHINE GADGETS — REPAIRED INVENTORY EDITOR & DISCOVERY MIGRATION
-- Safe, idempotent migration targeting the existing schema:
--   public.models, public.units, public.unit_media, public.unit_marks,
--   public.unit_private, storage.objects (bucket: 'unit-media').
--
-- What this fixes from the earlier failed attempt:
--   1. Removes the invalid `v.price_naira` reference in the seed INSERT
--      (the trigger calculates `price_naira` from base + markup or fixed rule).
--   2. Does NOT cast arbitrary text like 'Open Box' into the `device_condition`
--      enum. Stores the 5 customer-facing condition grades in a dedicated
--      `condition_grade` column and inspects `pg_enum` before writing to
--      `public.units.condition`.
--   3. Fixes `trim(new.condition)` inside the trigger (which fails when
--      `condition` is an enum) by checking `new.condition::text`.
--   4. Supports `publication_status` values: 'draft', 'published', 'unpublished'.
--   5. Adds structured `sim_config` and `network_status` columns so SIM
--      configuration and network lock status are never confused.
--   6. Preserves existing data, enum types, and administrator RLS policies.
--   7. Never auto-publishes the 5 owner-supplied draft devices.
-- =============================================================================

-- 1. Add structured inventory columns to public.units (non-destructive)
alter table public.units
  add column if not exists publication_status text not null default 'draft',
  add column if not exists base_price_naira bigint,
  add column if not exists markup_naira bigint not null default 50000,
  add column if not exists fixed_price_exception boolean not null default false,
  add column if not exists condition_grade text,
  add column if not exists sim_config text,
  add column if not exists network_status text,
  add column if not exists variant text,
  add column if not exists ram text,
  add column if not exists description text,
  add column if not exists attributes text[] not null default '{}',
  add column if not exists issues text[] not null default '{}',
  add column if not exists device_identifier text,
  add column if not exists admin_note text,
  add column if not exists inventory_key text;

-- Allow unconfirmed drafts to have NULL legacy `condition` without inventing a value.
-- Publishing still strictly requires a confirmed condition via the trigger below.
alter table public.units alter column condition drop not null;

-- Update constraints safely (idempotent)
alter table public.units drop constraint if exists units_publication_status_check;
alter table public.units add constraint units_publication_status_check
  check (publication_status in ('draft', 'published', 'unpublished'));

alter table public.units drop constraint if exists units_condition_grade_check;
alter table public.units add constraint units_condition_grade_check
  check (
    condition_grade is null
    or condition_grade in ('New', 'Open Box', 'UK Used — Grade A', 'UK Used — Grade B', 'Nigerian Used')
  );

alter table public.units drop constraint if exists units_sim_config_check;
alter table public.units add constraint units_sim_config_check
  check (
    sim_config is null
    or sim_config in ('Physical SIM', 'eSIM', 'Physical SIM + eSIM')
  );

alter table public.units drop constraint if exists units_network_status_check;
alter table public.units add constraint units_network_status_check
  check (
    network_status is null
    or network_status in ('SIM Unlocked', 'Network Locked', 'eSIM Locked', 'eSIM Unlocked', 'Chip Unlock')
  );

-- Indexes for fast public discovery, search, filtering, and deduplication
create unique index if not exists units_inventory_key_unique
  on public.units (inventory_key) where inventory_key is not null;
create index if not exists units_public_catalog_idx
  on public.units (status, publication_status, updated_at desc);
create index if not exists units_catalog_condition_idx
  on public.units (condition);
create index if not exists units_catalog_condition_grade_idx
  on public.units (condition_grade);
create index if not exists units_catalog_sim_config_idx
  on public.units (sim_config);
create index if not exists units_catalog_network_status_idx
  on public.units (network_status);
create index if not exists units_catalog_storage_idx
  on public.units (storage);
create index if not exists units_catalog_price_idx
  on public.units (price_naira);

-- 2. Add media metadata columns to public.unit_media (non-destructive)
alter table public.unit_media
  add column if not exists is_primary boolean not null default false,
  add column if not exists description text,
  add column if not exists source_url text,
  add column if not exists source_name text,
  add column if not exists licence_note text;

create index if not exists unit_media_order_idx
  on public.unit_media (unit_id, sort);

-- 3. Backfill unambiguous condition_grade values on existing records ONLY.
--    Never guess UK Used Grade A vs Grade B, and never overwrite existing grades.
update public.units
set condition_grade = case
  when lower(replace(btrim(condition::text), '_', ' ')) in ('brand new', 'new') then 'New'
  when lower(replace(btrim(condition::text), '_', ' ')) = 'open box' then 'Open Box'
  when lower(replace(btrim(condition::text), '_', ' ')) = 'nigerian used' then 'Nigerian Used'
  else condition_grade
end
where condition_grade is null
  and condition is not null;

-- 4. Preserve existing complete available listings (with real media) as published.
--    Seeded owner-initial drafts are explicitly excluded.
update public.units u
set publication_status = 'published'
where u.status::text = 'available'
  and u.publication_status = 'draft'
  and (u.condition_grade is not null or u.condition is not null)
  and u.price_naira is not null
  and u.price_naira > 0
  and coalesce(u.inventory_key, '') not like 'owner-initial:%'
  and exists (select 1 from public.unit_media m where m.unit_id = u.id);

-- 5. Enable RLS & define public read policies (preserves existing staff policies)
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
  using (
    exists (
      select 1 from public.units u
      where u.model_id = models.id
        and u.status = 'available'
        and u.publication_status = 'published'
    )
  );

create policy public_units on public.units for select to public
  using (status = 'available' and publication_status = 'published');

create policy public_media on public.unit_media for select to public
  using (
    exists (
      select 1 from public.units u
      where u.id = unit_media.unit_id
        and u.status = 'available'
        and u.publication_status = 'published'
    )
  );

create policy public_marks on public.unit_marks for select to public
  using (
    exists (
      select 1 from public.units u
      where u.id = unit_marks.unit_id
        and u.status = 'available'
        and u.publication_status = 'published'
    )
  );

-- Table & column privileges:
--   * anon gets SELECT ONLY on approved public columns (no base price, markup,
--     device_identifier, admin_note, inventory_key, or unit_private).
--   * authenticated retains staff-gated access governed by existing RLS policies.
--   * NEVER grant write privileges to anon or public.
revoke insert, update, delete on public.models, public.units, public.unit_media, public.unit_marks, public.unit_private from anon, public;
revoke select on public.unit_private from anon, public;

revoke select on public.units from anon, public;
grant select (
  id, ref, model_id, publication_status, condition, condition_grade, status,
  price_naira, storage, colour, sim_config, network_status, battery_health,
  description, variant, ram, attributes, issues, parts_history, test_results,
  checked_at, updated_at
) on public.units to anon;

revoke select on public.models from anon, public;
grant select (id, brand, name, category) on public.models to anon;

grant select on public.unit_media, public.unit_marks to anon;
grant select, insert, update, delete on public.models, public.units, public.unit_media, public.unit_marks, public.unit_private to authenticated;

-- 6. Storage public SELECT policy for published unit photos (existing bucket: 'unit-media')
--    Does NOT alter or drop existing administrator upload/delete policies.
drop policy if exists public_unit_media_objects on storage.objects;
create policy public_unit_media_objects on storage.objects for select to public
  using (
    bucket_id = 'unit-media'
    and exists (
      select 1
      from public.unit_media m
      join public.units u on u.id = m.unit_id
      where m.path = storage.objects.name
        and u.status = 'available'
        and u.publication_status = 'published'
    )
  );

grant select on storage.objects to anon, authenticated;
revoke insert, update, delete on storage.objects from anon, public;
grant insert, update, delete on storage.objects to authenticated;

-- 7. Pricing authority & publication validation trigger (enum-safe)
create or replace function public.apply_unit_price_and_validate_publication()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  model_brand text;
  model_name text;
begin
  -- Guard: marking an available published unit as sold/archived automatically unpublishes it
  if tg_op = 'UPDATE'
     and new.status::text in ('sold', 'archived')
     and old.status::text = 'available'
     and new.publication_status = 'published' then
    new.publication_status := 'unpublished';
  end if;

  -- Server-side pricing authority (prevents double-applying markup)
  if new.fixed_price_exception then
    select brand, name into model_brand, model_name
    from public.models
    where id = new.model_id;

    if lower(btrim(coalesce(model_brand, ''))) <> 'apple'
       or lower(btrim(coalesce(model_name, ''))) <> 'iphone 12 pro'
       or upper(btrim(coalesce(new.storage, ''))) <> '128GB'
       or not ('IDM' = any(coalesce(new.attributes, '{}'::text[]))) then
      raise exception 'The fixed price exception is only valid for Apple iPhone 12 Pro 128GB with the IDM attribute.';
    end if;

    new.base_price_naira := null;
    new.markup_naira := 0;
    new.price_naira := 300000;
  elsif new.base_price_naira is not null then
    if new.base_price_naira <= 0 then
      raise exception 'Base price must be greater than zero.';
    end if;
    if coalesce(new.markup_naira, 0) < 50000 then
      raise exception 'Ordinary device markup must be at least ₦50,000.';
    end if;
    new.price_naira := new.base_price_naira + new.markup_naira;
  elsif tg_op = 'INSERT' then
    raise exception 'A new ordinary device requires a base price and a markup of at least ₦50,000 (or the fixed-price exception).';
  elsif tg_op = 'UPDATE' and old.fixed_price_exception and not new.fixed_price_exception then
    raise exception 'Removing the fixed-price exception requires entering a base price and markup of at least ₦50,000.';
  end if;

  -- Publication requirements (enum-safe: casts condition & status to text)
  if new.publication_status = 'published' then
    if new.status::text <> 'available' then
      raise exception 'Only available devices can be published.';
    end if;

    if not exists (
      select 1 from public.models m
      where m.id = new.model_id
        and nullif(btrim(m.brand), '') is not null
        and nullif(btrim(m.name), '') is not null
    ) then
      raise exception 'A brand and model are required before publishing.';
    end if;

    if coalesce(
      nullif(btrim(new.condition_grade), ''),
      nullif(btrim(new.condition::text), '')
    ) is null then
      raise exception 'Confirm the device condition before publishing.';
    end if;

    if new.price_naira is null or new.price_naira <= 0 then
      raise exception 'A customer-facing selling price is required before publishing.';
    end if;

    if not exists (
      select 1 from public.unit_media m where m.unit_id = new.id
    ) then
      raise exception 'Add at least one device photograph before publishing.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists apply_unit_price_and_validate_publication on public.units;
create trigger apply_unit_price_and_validate_publication
before insert or update on public.units
for each row execute function public.apply_unit_price_and_validate_publication();

-- 8. Seed the 5 owner-supplied devices as DRAFTS ONLY (idempotent, enum-safe)
--    NOTE: Does NOT pass `price_naira` (removes the previous `v.price_naira` bug);
--    the BEFORE INSERT trigger calculates every selling price automatically:
--      * iPhone 15 Pro 128GB:        520,000 + 50,000 =   570,000
--      * iPhone 15 128GB:            550,000 + 50,000 =   600,000
--      * iPhone 16 128GB:            770,000 + 50,000 =   820,000
--      * iPhone 17 256GB:            950,000 + 50,000 = 1,000,000
--      * iPhone 12 Pro 128GB IDM:    fixed exception  =   300,000
insert into public.models (brand, name, category) values
  ('Apple', 'iPhone 15 Pro', 'phone'),
  ('Apple', 'iPhone 15', 'phone'),
  ('Apple', 'iPhone 16', 'phone'),
  ('Apple', 'iPhone 17', 'phone'),
  ('Apple', 'iPhone 12 Pro', 'phone')
on conflict (brand, name) do nothing;

do $$
declare
  v_cond_data_type text;
  v_cond_udt_schema text;
  v_cond_udt_name text;
  v_cond_is_enum boolean := false;
  v_open_box_enum_label text := null;
  v_status_data_type text;
  v_status_udt_schema text;
  v_status_udt_name text;
  v_status_is_enum boolean := false;
  v_status_available_expr text;
  v_open_box_expr text;
  v_sql text;
begin
  -- Inspect actual live column type of public.units.condition
  select c.data_type, c.udt_schema, c.udt_name
  into v_cond_data_type, v_cond_udt_schema, v_cond_udt_name
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = 'units'
    and c.column_name = 'condition';

  if v_cond_data_type = 'USER-DEFINED' then
    v_cond_is_enum := true;
    -- Only use an enum label that ACTUALLY exists in pg_enum (never guess/invent)
    select e.enumlabel
    into v_open_box_enum_label
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = v_cond_udt_schema
      and t.typname = v_cond_udt_name
      and lower(replace(e.enumlabel, '_', ' ')) = 'open box'
    limit 1;
  end if;

  -- Build safe SQL expression for the Open Box condition column value
  if v_cond_is_enum then
    if v_open_box_enum_label is not null then
      v_open_box_expr := format('%L::%I.%I', v_open_box_enum_label, v_cond_udt_schema, v_cond_udt_name);
    else
      v_open_box_expr := format('null::%I.%I', v_cond_udt_schema, v_cond_udt_name);
    end if;
  else
    v_open_box_expr := quote_literal('Open Box');
  end if;

  -- Inspect actual live column type of public.units.status
  select c.data_type, c.udt_schema, c.udt_name
  into v_status_data_type, v_status_udt_schema, v_status_udt_name
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = 'units'
    and c.column_name = 'status';

  if v_status_data_type = 'USER-DEFINED' then
    v_status_is_enum := true;
    if not exists (
      select 1
      from pg_enum e
      join pg_type t on t.oid = e.enumtypid
      join pg_namespace n on n.oid = t.typnamespace
      where n.nspname = v_status_udt_schema
        and t.typname = v_status_udt_name
        and e.enumlabel = 'available'
    ) then
      raise exception 'Expected enum label "available" was not found on %.%.', v_status_udt_schema, v_status_udt_name;
    end if;
    v_status_available_expr := format('%L::%I.%I', 'available', v_status_udt_schema, v_status_udt_name);
  else
    v_status_available_expr := quote_literal('available');
  end if;

  -- Build safe NULL expression matching condition's exact type
  v_sql := format($fmt$
    insert into public.units (
      model_id, condition, condition_grade, status, publication_status,
      base_price_naira, markup_naira, fixed_price_exception,
      storage, colour, sim_config, network_status,
      attributes, issues, device_identifier, admin_note, inventory_key
    )
    select
      m.id,
      v.legacy_condition,
      v.condition_grade,
      %1$s,
      'draft',
      v.base_price_naira,
      v.markup_naira,
      v.fixed_price_exception,
      v.storage,
      v.colour,
      v.sim_config,
      v.network_status,
      v.attributes,
      v.issues,
      v.device_identifier,
      v.admin_note,
      v.inventory_key
    from (
      values
        (
          'iPhone 15 Pro',
          %2$s,
          null::text,
          520000::bigint,
          50000::bigint,
          false,
          '128GB',
          null::text,
          'Physical SIM + eSIM',
          'SIM Unlocked',
          array['No Face ID']::text[],
          array['No Face ID']::text[],
          null::text,
          'Condition not yet confirmed. Image awaiting administrator review.'::text,
          'owner-initial:iphone-15-pro-128'
        ),
        (
          'iPhone 15',
          %2$s,
          null::text,
          550000::bigint,
          50000::bigint,
          false,
          '128GB',
          null::text,
          'Physical SIM + eSIM',
          'SIM Unlocked',
          '{}'::text[],
          '{}'::text[],
          null::text,
          'Condition not yet confirmed. Image awaiting administrator review.'::text,
          'owner-initial:iphone-15-128'
        ),
        (
          'iPhone 16',
          %3$s,
          'Open Box',
          770000::bigint,
          50000::bigint,
          false,
          '128GB',
          null::text,
          'Physical SIM + eSIM',
          'SIM Unlocked',
          '{}'::text[],
          '{}'::text[],
          null::text,
          'Supplier-reported colour: Pink. Confirm actual unit before publishing. Image awaiting administrator review.'::text,
          'owner-initial:iphone-16-128'
        ),
        (
          'iPhone 17',
          %3$s,
          'Open Box',
          950000::bigint,
          50000::bigint,
          false,
          '256GB',
          null::text,
          'eSIM',
          'SIM Unlocked',
          '{}'::text[],
          '{}'::text[],
          'BH99'::text,
          'Device identifier BH99 supplied. Image awaiting administrator review.'::text,
          'owner-initial:iphone-17-256'
        ),
        (
          'iPhone 12 Pro',
          %2$s,
          null::text,
          null::bigint,
          0::bigint,
          true,
          '128GB',
          null::text,
          null::text,
          null::text,
          array['IDM']::text[],
          '{}'::text[],
          null::text,
          'Fixed-price exception: exactly ₦300,000 final selling price (no ordinary markup). Condition not yet confirmed. Image awaiting administrator review.'::text,
          'owner-initial:iphone-12-pro-128-idm'
        )
    ) as v(
      model_name, legacy_condition, condition_grade, base_price_naira, markup_naira,
      fixed_price_exception, storage, colour, sim_config, network_status,
      attributes, issues, device_identifier, admin_note, inventory_key
    )
    join public.models m on m.brand = 'Apple' and m.name = v.model_name
    on conflict (inventory_key) where inventory_key is not null do nothing;
  $fmt$,
    v_status_available_expr,
    case when v_cond_is_enum then format('null::%I.%I', v_cond_udt_schema, v_cond_udt_name) else 'null::text' end,
    v_open_box_expr
  );

  execute v_sql;

  raise notice 'Condition column type: % (enum=%). Open Box enum label found: %.',
    coalesce(v_cond_udt_name, v_cond_data_type), v_cond_is_enum, coalesce(v_open_box_enum_label, 'none — stored in condition_grade');
end $$;

-- 9. Post-migration verification summary (raises notice, non-destructive)
do $$
declare
  rec record;
begin
  for rec in
    select u.inventory_key, m.name, u.storage, u.condition_grade, u.sim_config,
           u.network_status, u.base_price_naira, u.markup_naira, u.price_naira,
           u.fixed_price_exception, u.publication_status, u.device_identifier
    from public.units u
    join public.models m on m.id = u.model_id
    where u.inventory_key like 'owner-initial:%'
    order by u.inventory_key
  loop
    raise notice 'Seeded draft: % | % % | grade=% | sim=% | net=% | base=% | markup=% | price=% | fixed=% | pub=% | id=%',
      rec.inventory_key, rec.name, rec.storage, rec.condition_grade,
      rec.sim_config, rec.network_status, rec.base_price_naira, rec.markup_naira,
      rec.price_naira, rec.fixed_price_exception, rec.publication_status, rec.device_identifier;
  end loop;
end $$;
