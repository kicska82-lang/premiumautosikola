-- Dedicated private bucket: only the authenticated server-side admin action writes.
-- The web app serves a file only if attached to an instructor and access is allowed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('instructor-portraits', 'instructor-portraits', false, 3145728,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
