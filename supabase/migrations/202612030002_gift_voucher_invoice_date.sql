alter table public.gift_voucher_orders
  add column if not exists invoice_issued_at date;
