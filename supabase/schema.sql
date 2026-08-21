-- PoolMarket - esquema productivo para Supabase
-- Ejecutar en SQL Editor sobre un proyecto nuevo.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key,
  email text not null unique,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  role text not null default 'buyer' check (role in ('buyer','provider','admin')),
  status text not null default 'active' check (status in ('active','inactive','deleted')),
  provider_id uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid null references public.profiles(id) on delete set null,
  business_name text not null,
  cuit text not null unique,
  category text not null default '',
  address text not null default '',
  city text not null default '',
  province text not null default '',
  postal_code text not null default '',
  phone text not null default '',
  description text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected','inactive')),
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  drop constraint if exists profiles_provider_id_fkey;
alter table public.profiles
  add constraint profiles_provider_id_fkey foreign key (provider_id) references public.providers(id) on delete set null;

create table if not exists public.lots (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete restrict,
  name text not null,
  category text not null,
  brand text not null default '',
  description text not null default '',
  total_units integer not null check (total_units > 0),
  reserved_units integer not null default 0 check (reserved_units >= 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  min_activation_percent integer not null default 100 check (min_activation_percent between 1 and 100),
  ends_at timestamptz not null,
  status text not null default 'active' check (status in ('draft','active','completed','expired','archived','cancelled')),
  pickup_address text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lot_reserved_not_over_total check (reserved_units <= total_units)
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  lot_id uuid not null references public.lots(id) on delete restrict,
  buyer_id uuid not null references public.profiles(id) on delete restrict,
  units integer not null check (units > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  total_amount numeric(14,2) not null check (total_amount >= 0),
  status text not null default 'active' check (status in ('active','completed','cancelled','released')),
  created_at timestamptz not null default now(),
  cancelled_at timestamptz null
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  lot_id uuid not null references public.lots(id) on delete restrict,
  provider_id uuid not null references public.providers(id) on delete restrict,
  gross_amount numeric(14,2) not null default 0,
  platform_fee numeric(14,2) not null default 0,
  net_amount numeric(14,2) not null default 0,
  status text not null default 'pending' check (status in ('pending','paid','cancelled','refunded')),
  closed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid null references public.profiles(id) on delete set null,
  entity text not null,
  entity_id text not null,
  action text not null,
  summary text not null,
  old_data jsonb null,
  new_data jsonb null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lots_status_ends_at on public.lots(status, ends_at);
create index if not exists idx_lots_provider on public.lots(provider_id);
create index if not exists idx_reservations_buyer on public.reservations(buyer_id, created_at desc);
create index if not exists idx_reservations_lot on public.reservations(lot_id, status);
create index if not exists idx_audit_created_at on public.audit_log(created_at desc);
create index if not exists idx_profiles_role_status on public.profiles(role, status);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists trg_providers_touch on public.providers;
create trigger trg_providers_touch before update on public.providers for each row execute function public.touch_updated_at();
drop trigger if exists trg_lots_touch on public.lots;
create trigger trg_lots_touch before update on public.lots for each row execute function public.touch_updated_at();

-- Perfil automático al crear una cuenta de Supabase Auth.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider_id uuid;
begin
  insert into public.profiles (id, email, first_name, last_name, phone, role, status)
  values (
    new.id,
    coalesce(new.email,''),
    coalesce(new.raw_user_meta_data->>'first_name',''),
    coalesce(new.raw_user_meta_data->>'last_name',''),
    coalesce(new.raw_user_meta_data->>'phone',''),
    case when new.raw_user_meta_data->>'role'='provider' and coalesce(new.raw_user_meta_data->>'business_name','')<>'' and coalesce(new.raw_user_meta_data->>'cuit','')<>'' then 'provider' else 'buyer' end,
    'active'
  )
  on conflict (id) do update set email = excluded.email;

  if new.raw_user_meta_data->>'role' = 'provider' and coalesce(new.raw_user_meta_data->>'business_name','') <> '' then
    insert into public.providers(owner_id,business_name,cuit,category,address,city,province,postal_code,phone,description,status,verified)
    values(
      new.id,
      new.raw_user_meta_data->>'business_name',
      new.raw_user_meta_data->>'cuit',
      coalesce(new.raw_user_meta_data->>'category',''),
      coalesce(new.raw_user_meta_data->>'address',''),
      coalesce(new.raw_user_meta_data->>'city',''),
      coalesce(new.raw_user_meta_data->>'province',''),
      coalesce(new.raw_user_meta_data->>'postal_code',''),
      coalesce(new.raw_user_meta_data->>'phone',''),
      coalesce(new.raw_user_meta_data->>'description',''),
      'pending', false
    ) returning id into v_provider_id;
    update public.profiles set provider_id=v_provider_id where id=new.id;
  end if;

  insert into public.audit_log(actor_id, entity, entity_id, action, summary, new_data)
  values (
    new.id,
    'profiles',
    new.id::text,
    'create',
    case when v_provider_id is not null then 'Cuenta de proveedor creada; solicitud pendiente de aprobación' else 'Cuenta de comprador creada' end,
    jsonb_build_object('email', coalesce(new.email,''), 'provider_id', v_provider_id)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_auth_user();

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.status = 'active');
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.status = 'active');
$$;

create or replace function public.is_provider_member(p_provider_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.profiles me
    where me.id=auth.uid() and me.role='provider' and me.status='active' and me.provider_id=p_provider_id
  ) or exists(
    select 1 from public.providers p where p.id=p_provider_id and p.owner_id=auth.uid()
  );
$$;

create or replace function public.owns_provider(p_provider_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.profiles me
    join public.providers p on p.id=me.provider_id
    where me.id = auth.uid() and me.role='provider' and me.status='active' and me.provider_id = p_provider_id and p.status='approved'
  ) or exists(
    select 1 from public.providers p where p.id=p_provider_id and p.owner_id=auth.uid() and p.status='approved'
  );
$$;

create or replace function public.provider_can_view_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1
    from public.reservations r
    join public.lots l on l.id = r.lot_id
    join public.profiles me on me.id = auth.uid()
    where r.buyer_id = p_profile_id and me.role='provider' and me.status='active' and me.provider_id = l.provider_id
  );
$$;

-- Auditoría genérica para cambios de negocio.
create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text;
  v_action text;
  v_old jsonb;
  v_new jsonb;
begin
  -- Las operaciones de backend con service_role no tienen auth.uid().
  -- Esas acciones administrativas se registran explícitamente desde la Edge Function
  -- para conservar al administrador real como actor y evitar eventos duplicados.
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  v_action := lower(tg_op);
  if tg_op = 'DELETE' then
    v_old := to_jsonb(old); v_new := null; v_id := coalesce(v_old->>'id','');
  elsif tg_op = 'UPDATE' then
    v_old := to_jsonb(old); v_new := to_jsonb(new); v_id := coalesce(v_new->>'id','');
  else
    v_old := null; v_new := to_jsonb(new); v_id := coalesce(v_new->>'id','');
  end if;

  insert into public.audit_log(actor_id, entity, entity_id, action, summary, old_data, new_data)
  values (
    auth.uid(),
    tg_table_name,
    v_id,
    v_action,
    initcap(tg_table_name) || ' ' || v_action || case when v_id <> '' then ' ('||v_id||')' else '' end,
    v_old,
    v_new
  );
  return coalesce(new, old);
end;
$$;

drop trigger if exists audit_profiles on public.profiles;
create trigger audit_profiles after insert or update or delete on public.profiles for each row execute function public.audit_row_change();
drop trigger if exists audit_providers on public.providers;
create trigger audit_providers after insert or update or delete on public.providers for each row execute function public.audit_row_change();
drop trigger if exists audit_lots on public.lots;
create trigger audit_lots after insert or update or delete on public.lots for each row execute function public.audit_row_change();
drop trigger if exists audit_reservations on public.reservations;
create trigger audit_reservations after insert or update or delete on public.reservations for each row execute function public.audit_row_change();

-- Reserva transaccional con bloqueo de fila para evitar sobreventa concurrente.
create or replace function public.create_reservation(p_lot_id uuid, p_units integer)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lot public.lots;
  v_res public.reservations;
  v_new_reserved integer;
  v_pct numeric;
begin
  if auth.uid() is null or not public.is_active_user() then raise exception 'Usuario no habilitado'; end if;
  if not exists(select 1 from public.profiles where id = auth.uid() and role = 'buyer') then raise exception 'Solo un comprador puede reservar'; end if;
  if p_units is null or p_units < 1 then raise exception 'Cantidad inválida'; end if;

  select * into v_lot from public.lots where id = p_lot_id for update;
  if not found then raise exception 'Lote inexistente'; end if;
  if v_lot.status <> 'active' or v_lot.ends_at <= now() then raise exception 'El lote ya no está disponible'; end if;
  if v_lot.reserved_units + p_units > v_lot.total_units then raise exception 'No hay unidades suficientes'; end if;

  insert into public.reservations(lot_id,buyer_id,units,unit_price,total_amount,status)
  values(v_lot.id,auth.uid(),p_units,v_lot.unit_price,v_lot.unit_price*p_units,'active')
  returning * into v_res;

  v_new_reserved := v_lot.reserved_units + p_units;
  v_pct := (v_new_reserved::numeric / v_lot.total_units::numeric) * 100;
  update public.lots
  set reserved_units = v_new_reserved,
      status = case when v_pct >= v_lot.min_activation_percent then 'completed' else status end
  where id = v_lot.id;

  return v_res;
end;
$$;

create or replace function public.cancel_reservation(p_reservation_id uuid)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.reservations;
  v_lot public.lots;
begin
  if auth.uid() is null or not public.is_active_user() then raise exception 'Usuario no habilitado'; end if;
  select * into v_res from public.reservations where id = p_reservation_id and buyer_id = auth.uid() for update;
  if not found then raise exception 'Reserva inexistente'; end if;
  if v_res.status <> 'active' then raise exception 'La reserva ya no está activa'; end if;
  select * into v_lot from public.lots where id = v_res.lot_id for update;
  if v_lot.status <> 'active' then raise exception 'El lote ya cerró y la reserva no puede cancelarse'; end if;

  update public.reservations set status='cancelled', cancelled_at=now() where id=v_res.id returning * into v_res;
  update public.lots set reserved_units = greatest(0,reserved_units-v_res.units) where id=v_res.lot_id;
  return v_res;
end;
$$;

grant execute on function public.create_reservation(uuid,integer) to authenticated;
grant execute on function public.cancel_reservation(uuid) to authenticated;

create or replace function public.archive_lot(p_lot_id uuid)
returns public.lots
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lot public.lots;
begin
  if auth.uid() is null or not public.is_active_user() then raise exception 'Usuario no habilitado'; end if;
  select * into v_lot from public.lots where id=p_lot_id for update;
  if not found then raise exception 'Lote inexistente'; end if;
  if not (public.is_admin() or public.owns_provider(v_lot.provider_id)) then raise exception 'Sin permisos'; end if;
  if v_lot.status='completed' then raise exception 'Un lote completado no puede archivarse como si no hubiera cerrado'; end if;
  update public.lots set status='archived' where id=p_lot_id returning * into v_lot;
  return v_lot;
end;
$$;

grant execute on function public.archive_lot(uuid) to authenticated;

-- RLS
alter table public.profiles enable row level security;
alter table public.providers enable row level security;
alter table public.lots enable row level security;
alter table public.reservations enable row level security;
alter table public.sales enable row level security;
alter table public.audit_log enable row level security;

-- Permisos base explícitos para PostgREST. Las políticas RLS siguen decidiendo qué filas puede ver cada rol.
grant usage on schema public to anon, authenticated;
grant select on public.providers, public.lots to anon;
grant select on public.profiles, public.providers, public.lots, public.reservations, public.sales, public.audit_log to authenticated;
grant insert on public.lots to authenticated;

-- profiles
create policy "profiles own admin provider select" on public.profiles for select
using (id = auth.uid() or public.is_admin() or public.provider_can_view_profile(id));
create policy "profiles own update" on public.profiles for update
using (id = auth.uid() and public.is_active_user())
with check (id = auth.uid() and public.is_active_user());

-- Evita escalamiento de privilegios desde el cliente: un usuario solo puede modificar sus datos básicos.
revoke update on public.profiles from authenticated;
grant update(first_name,last_name,phone) on public.profiles to authenticated;

-- providers
create policy "approved providers public select" on public.providers for select
using (status='approved' or public.is_provider_member(id) or public.is_admin());
create policy "provider owner insert" on public.providers for insert to authenticated
with check (owner_id=auth.uid() and public.is_active_user());
create policy "provider owner admin update" on public.providers for update to authenticated
using (public.is_provider_member(id) or public.is_admin())
with check (public.is_provider_member(id) or public.is_admin());

-- El navegador no puede autoaprobar proveedores ni crear empresas arbitrarias.
revoke insert on public.providers from authenticated;
revoke update on public.providers from authenticated;
grant update(business_name,category,address,city,province,postal_code,phone,description) on public.providers to authenticated;

-- lots
create policy "public active completed lots select" on public.lots for select
using (status in ('active','completed') or public.owns_provider(provider_id) or public.is_admin());
create policy "provider admin lots insert" on public.lots for insert to authenticated
with check ((public.owns_provider(provider_id) or public.is_admin()) and public.is_active_user());
create policy "provider admin lots update" on public.lots for update to authenticated
using ((public.owns_provider(provider_id) or public.is_admin()) and public.is_active_user())
with check ((public.owns_provider(provider_id) or public.is_admin()) and public.is_active_user());

-- reserved_units es estado transaccional y solo se modifica desde RPC.
revoke update on public.lots from authenticated;
grant update(name,category,brand,description,total_units,unit_price,min_activation_percent,ends_at,pickup_address,image_url) on public.lots to authenticated;

-- reservations: altas/bajas por RPC; lectura por interesado.
create policy "reservation parties select" on public.reservations for select to authenticated
using (
  buyer_id=auth.uid()
  or public.is_admin()
  or exists(select 1 from public.lots l where l.id=lot_id and public.owns_provider(l.provider_id))
);

-- sales
create policy "sales provider admin select" on public.sales for select to authenticated
using (public.is_admin() or public.owns_provider(provider_id));

-- audit
create policy "audit admin select" on public.audit_log for select to authenticated using (public.is_admin());

-- Bucket público para imágenes de producto. Las escrituras siguen protegidas por RLS.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "product images authenticated upload" on storage.objects for insert to authenticated
with check (
  bucket_id='product-images'
  and public.is_active_user()
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "product images owner update" on storage.objects for update to authenticated
using (bucket_id='product-images' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id='product-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "product images owner delete" on storage.objects for delete to authenticated
using (bucket_id='product-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- IMPORTANTE: crear el primer admin manualmente después del signup:
-- update public.profiles set role='admin' where email='tu-email@dominio.com';
