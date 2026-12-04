alter table public.gift_voucher_orders
  add column if not exists invoice_file_path text,
  add column if not exists invoice_file_name text,
  add column if not exists invoice_file_uploaded_at timestamptz;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gift-voucher-invoices',
  'gift-voucher-invoices',
  false,
  3145728,
  array['application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
