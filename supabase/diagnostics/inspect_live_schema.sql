-- =============================================================================
-- MUSTHINE GADGETS — READ-ONLY LIVE SCHEMA DIAGNOSTIC
-- Run this FIRST in the Supabase SQL Editor before applying any migration.
-- It does not modify any tables, policies, or data.
-- =============================================================================

-- 1. Existing tables in public schema
select table_name, table_type
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- 2. Column definitions, exact types (including enums), nullability, defaults
select
  table_name,
  ordinal_position,
  column_name,
  data_type,
  udt_schema,
  udt_name,
  is_nullable,
  column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff')
order by table_name, ordinal_position;

-- 3. All enum types and their exact labels (check device_condition, status, etc.)
select
  n.nspname as enum_schema,
  t.typname as enum_name,
  e.enumsortorder,
  e.enumlabel
from pg_type t
join pg_enum e on t.oid = e.enumtypid
join pg_namespace n on n.oid = t.typnamespace
where n.nspname in ('public')
order by t.typname, e.enumsortorder;

-- 4. Constraints (PK, FK, UNIQUE, CHECK) on catalog tables
select
  c.conrelid::regclass as table_name,
  c.conname as constraint_name,
  c.contype as constraint_type,
  pg_get_constraintdef(c.oid) as definition
from pg_constraint c
join pg_namespace n on n.oid = c.connamespace
where n.nspname = 'public'
  and c.conrelid::regclass::text in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff')
order by table_name, constraint_type, constraint_name;

-- 5. Indexes
select tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff')
order by tablename, indexname;

-- 6. Triggers & trigger functions
select
  event_object_table as table_name,
  trigger_name,
  action_timing,
  event_manipulation,
  action_statement
from information_schema.triggers
where trigger_schema = 'public'
  and event_object_table in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private')
order by event_object_table, trigger_name;

-- 7. Functions in public schema
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as args,
  p.prosecdef as security_definer,
  p.proconfig as config
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
order by p.proname;

-- 8. RLS enabled status
select
  relname as table_name,
  relrowsecurity as rls_enabled,
  relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and relname in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff')
order by relname;

-- 9. Existing RLS policies on public tables and storage.objects
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where (schemaname = 'public' and tablename in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff'))
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

-- 10. Role privileges (table-level and column-level) for anon & authenticated
select table_schema, table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('models', 'units', 'unit_media', 'unit_marks', 'unit_private', 'staff')
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by table_name, grantee, privilege_type;

select table_name, column_name, grantee, privilege_type
from information_schema.role_column_grants
where table_schema = 'public'
  and table_name in ('models', 'units')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, column_name;

-- 11. Storage buckets
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
order by name;

-- 12. Existing inventory summary (non-sensitive fields only)
select
  u.id,
  u.ref,
  m.brand,
  m.name as model_name,
  u.condition,
  u.status,
  u.price_naira,
  u.storage,
  u.colour,
  (select count(*) from public.unit_media um where um.unit_id = u.id) as media_count
from public.units u
left join public.models m on m.id = u.model_id
order by u.updated_at desc nulls last
limit 50;
