-- Additive singleton; existing hero, courses, applications and contracts stay unchanged.
begin;
create table if not exists public.homepage_settings (
  id text primary key check (id = 'main'),
  copy jsonb not null default '{}'::jsonb check (jsonb_typeof(copy) = 'object' and octet_length(copy::text) <= 250000),
  kreta_image text not null default '/images/kreta-ejogsi-utmutato-igazolassal-v3.webp',
  kreta_phone text not null default '+36302352597' check (kreta_phone ~ '^\+[0-9]{7,15}$'),
  promotion_enabled boolean not null default true,
  promotion_start date not null default '2027-01-01',
  promotion_end date not null default '2027-01-31',
  promotion_percent smallint not null default 20 check (promotion_percent between 1 and 100),
  promotion_title text not null default 'Januári nyitási akció' check (length(btrim(promotion_title)) between 1 and 140),
  promotion_button text not null default 'Érdeklődöm az akcióról' check (length(btrim(promotion_button)) between 1 and 100),
  promotion_extra text not null default '' check (length(promotion_extra) <= 1000),
  updated_at timestamptz not null default now(),
  check (promotion_end >= promotion_start),
  check (kreta_image in ('/images/kreta-ejogsi-utmutato-igazolassal-v3.webp','/images/kreta-kepzesi-igazolas-minta.webp','/images/kreta-kepzoszerv-valasztas.webp','/images/kreta-kepzoszerv-megerosites.webp','/images/kreta-dokumentum-letoltes.webp','/images/kreta-szuloi-jovahagyas.webp'))
);
insert into public.homepage_settings(id) values ('main') on conflict (id) do nothing;
alter table public.homepage_settings enable row level security;
revoke all on public.homepage_settings from public, anon, authenticated;
grant select on public.homepage_settings to anon,authenticated;
grant update on public.homepage_settings to authenticated;
drop policy if exists "homepage settings public read" on public.homepage_settings;
create policy "homepage settings public read" on public.homepage_settings for select to anon,authenticated using (id='main');
drop policy if exists "homepage settings admin update" on public.homepage_settings;
create policy "homepage settings admin update" on public.homepage_settings for update to authenticated using (id='main' and public.is_admin()) with check (id='main' and public.is_admin());
drop trigger if exists homepage_settings_updated on public.homepage_settings;
create trigger homepage_settings_updated before update on public.homepage_settings for each row execute procedure public.set_updated_at();
commit;
