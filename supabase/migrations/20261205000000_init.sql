-- RefillRadar: initiales Schema
-- Prinzip: Bestand wird NIE von einem Job verändert. Gespeichert wird der letzte
-- gezählte Stand (counted_stock + counted_at); der aktuelle Bestand wird daraus berechnet.

-- ---------------------------------------------------------------------------
-- Typen
-- ---------------------------------------------------------------------------
create type public.product_category as enum ('medication', 'catheter', 'care');
create type public.tracking_mode    as enum ('daily', 'packages');
create type public.source_type      as enum ('pharmacy', 'online');
create type public.stock_event_type as enum ('created', 'count', 'delivery', 'opened');

-- ---------------------------------------------------------------------------
-- Produkte
-- ---------------------------------------------------------------------------
create table public.products (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 120),
  category          public.product_category not null,
  unit              text not null default 'Stück' check (char_length(unit) between 1 and 40),
  pack_size         numeric(10, 2) not null check (pack_size > 0),
  tracking_mode     public.tracking_mode not null default 'daily',
  -- Modus 'daily': Einheiten pro Tag
  daily_usage       numeric(10, 3) not null default 0 check (daily_usage >= 0),
  -- Modus 'packages': knapp, sobald geschlossene Packungen <= diesem Wert
  reorder_at_packs  integer not null default 1 check (reorder_at_packs >= 0),
  source_type       public.source_type not null default 'pharmacy',
  source_name       text check (char_length(source_name) <= 120),
  shop_url          text check (shop_url is null or shop_url ~* '^https?://'),
  note              text check (char_length(note) <= 2000),
  -- 'daily': Einheiten; 'packages': geschlossene Packungen
  counted_stock     numeric(12, 3) not null default 0 check (counted_stock >= 0),
  counted_at        timestamptz not null default now(),
  alert_sent_at     timestamptz,
  archived          boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index products_user_idx on public.products (user_id) where not archived;
create index products_alert_idx on public.products (alert_sent_at) where not archived;

-- ---------------------------------------------------------------------------
-- Verlauf aller Bestandsänderungen
-- ---------------------------------------------------------------------------
create table public.stock_events (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id   uuid not null references public.products (id) on delete cascade,
  type         public.stock_event_type not null,
  quantity     numeric(12, 3) not null,  -- gezählter Wert, gelieferte Packungen, geöffnete Packungen
  stock_after  numeric(12, 3) not null,
  created_at   timestamptz not null default now()
);

create index stock_events_product_idx on public.stock_events (product_id, created_at desc);
create index stock_events_user_idx on public.stock_events (user_id);

-- ---------------------------------------------------------------------------
-- Einstellungen
-- ---------------------------------------------------------------------------
create table public.user_settings (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  push_enabled    boolean not null default true,
  email_enabled   boolean not null default true,
  notify_email    text check (notify_email is null or notify_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  timezone        text not null default 'Europe/Zurich',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Web-Push-Abos (ein Eintrag pro Gerät/Browser)
-- ---------------------------------------------------------------------------
create table public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint    text not null unique,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now()
);

create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- ---------------------------------------------------------------------------
-- Berechnungen (müssen zu src/lib/stock.ts passen)
-- ---------------------------------------------------------------------------
create or replace function public.compute_stock(
  p_mode public.tracking_mode, p_counted numeric, p_counted_at timestamptz, p_daily numeric
) returns numeric
language sql stable set search_path = ''
as $$
  select case
    when p_mode = 'packages' then p_counted
    else greatest(0, p_counted - p_daily * extract(epoch from (now() - p_counted_at)) / 86400.0)
  end
$$;

create or replace function public.compute_is_low(
  p_mode public.tracking_mode, p_counted numeric, p_counted_at timestamptz,
  p_daily numeric, p_reorder_at integer
) returns boolean
language sql stable set search_path = ''
as $$
  select case
    when p_mode = 'packages' then p_counted <= p_reorder_at
    when p_daily <= 0 then false
    else floor(public.compute_stock(p_mode, p_counted, p_counted_at, p_daily) / p_daily) <= 7
  end
$$;

-- ---------------------------------------------------------------------------
-- Trigger: Konsistenz bei Änderungen
-- ---------------------------------------------------------------------------
create or replace function public.products_before_update()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_current numeric;
begin
  -- Besitz darf nicht wechseln
  new.user_id := old.user_id;

  -- 1) Moduswechsel: Bestand umrechnen (sofern nicht gleichzeitig neu gezählt)
  if new.tracking_mode <> old.tracking_mode and new.counted_stock = old.counted_stock then
    v_current := public.compute_stock(old.tracking_mode, old.counted_stock, old.counted_at, old.daily_usage);
    if new.tracking_mode = 'packages' then
      new.counted_stock := floor(v_current / new.pack_size);
    else
      new.counted_stock := old.counted_stock * new.pack_size;
    end if;
    new.counted_at := now();

  -- 2) Tagesverbrauch geändert: neuen Basiswert mit altem Verbrauch setzen
  elsif new.tracking_mode = 'daily'
        and new.daily_usage <> old.daily_usage
        and new.counted_stock = old.counted_stock
        and new.counted_at = old.counted_at then
    new.counted_stock := public.compute_stock('daily', old.counted_stock, old.counted_at, old.daily_usage);
    new.counted_at := now();
  end if;

  -- 3) Nicht mehr knapp -> Warnung wieder scharf schalten
  if new.alert_sent_at is not null
     and not public.compute_is_low(new.tracking_mode, new.counted_stock, new.counted_at,
                                   new.daily_usage, new.reorder_at_packs) then
    new.alert_sent_at := null;
  end if;

  new.updated_at := now();
  return new;
end
$$;

create trigger products_before_update
before update on public.products
for each row execute function public.products_before_update();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

create trigger user_settings_touch
before update on public.user_settings
for each row execute function public.touch_updated_at();

-- Einstellungen bei Registrierung anlegen
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.user_settings (user_id, notify_email)
  values (new.id, new.email)
  on conflict (user_id) do nothing;
  return new;
end
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Bestandsaktionen (security invoker: RLS gilt)
-- ---------------------------------------------------------------------------
create or replace function public.record_stock(
  p_product_id uuid, p_type public.stock_event_type, p_quantity numeric
) returns numeric
language plpgsql security invoker set search_path = ''
as $$
declare
  p public.products;
  v_current numeric;
  v_new numeric;
begin
  if p_quantity is null or p_quantity < 0 then
    raise exception 'invalid_quantity' using errcode = '22023';
  end if;

  select * into p from public.products where id = p_product_id for update;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  v_current := public.compute_stock(p.tracking_mode, p.counted_stock, p.counted_at, p.daily_usage);

  case p_type
    when 'count' then
      v_new := p_quantity;
    when 'delivery' then
      -- p_quantity = Anzahl Packungen
      if p.tracking_mode = 'packages' then
        v_new := v_current + p_quantity;
      else
        v_new := v_current + p_quantity * p.pack_size;
      end if;
    when 'opened' then
      if p.tracking_mode <> 'packages' then
        raise exception 'opened_requires_packages_mode' using errcode = '22023';
      end if;
      v_new := greatest(0, v_current - p_quantity);
    else
      raise exception 'invalid_type' using errcode = '22023';
  end case;

  update public.products
     set counted_stock = v_new, counted_at = now()
   where id = p_product_id;

  insert into public.stock_events (user_id, product_id, type, quantity, stock_after)
  values (p.user_id, p_product_id, p_type, p_quantity, v_new);

  return v_new;
end
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.products           enable row level security;
alter table public.stock_events       enable row level security;
alter table public.user_settings      enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "products: own rows" on public.products
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "stock_events: read own" on public.stock_events
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "stock_events: insert own" on public.stock_events
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.products pr
                where pr.id = product_id and pr.user_id = (select auth.uid()))
  );

create policy "user_settings: read own" on public.user_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "user_settings: update own" on public.user_settings
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "push_subscriptions: own rows" on public.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Rechte: anon hat keinen Zugriff
revoke all on public.products, public.stock_events, public.user_settings, public.push_subscriptions from anon;
revoke execute on function public.record_stock(uuid, public.stock_event_type, numeric) from public, anon;
grant execute on function public.record_stock(uuid, public.stock_event_type, numeric) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
