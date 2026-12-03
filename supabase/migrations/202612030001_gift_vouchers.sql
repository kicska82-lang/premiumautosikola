create table if not exists public.gift_voucher_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  voucher_code text not null unique,
  amount_huf integer not null check (amount_huf between 1000 and 2000000),
  purchaser_name text not null,
  purchaser_email text not null,
  billing_name text not null,
  billing_postal_code text not null,
  billing_city text not null,
  billing_address text not null,
  billing_tax_number text,
  recipient_name text,
  gift_message text,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'cancelled')),
  voucher_status text not null default 'inactive'
    check (voucher_status in ('inactive', 'active', 'partially_redeemed', 'redeemed', 'expired')),
  email_status text not null default 'not_sent'
    check (email_status in ('not_sent', 'sent', 'failed')),
  remaining_huf integer not null check (remaining_huf >= 0),
  privacy_notice_version text not null default 'gift-voucher-2026-12-03',
  terms_version text not null default 'gift-voucher-terms-pending-review',
  privacy_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  voucher_emailed_at timestamptz,
  valid_until date,
  constraint gift_voucher_remaining_lte_amount check (remaining_huf <= amount_huf)
);

create index if not exists gift_voucher_orders_created_idx
  on public.gift_voucher_orders (created_at desc);
create index if not exists gift_voucher_orders_email_idx
  on public.gift_voucher_orders (purchaser_email);

alter table public.gift_voucher_orders enable row level security;

drop policy if exists "Admins can read gift voucher orders" on public.gift_voucher_orders;
create policy "Admins can read gift voucher orders"
  on public.gift_voucher_orders for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can update gift voucher orders" on public.gift_voucher_orders;
create policy "Admins can update gift voucher orders"
  on public.gift_voucher_orders for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

revoke all on public.gift_voucher_orders from anon, authenticated;
grant select, update on public.gift_voucher_orders to authenticated;
grant all on public.gift_voucher_orders to service_role;
