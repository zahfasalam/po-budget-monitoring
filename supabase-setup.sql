-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel semua -> Run.

-- 1) Tabel data (semua koleksi aplikasi disimpan di sini sebagai JSON)
create table if not exists public.records (
  collection text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

-- 2) Keamanan: hanya user yang sudah login yang boleh baca/tulis
alter table public.records enable row level security;

drop policy if exists "login_boleh_semua" on public.records;
create policy "login_boleh_semua" on public.records
  for all to authenticated
  using (true) with check (true);

-- 3) Realtime: perubahan teman langsung muncul di layarmu
do $$
begin
  alter publication supabase_realtime add table public.records;
exception when duplicate_object then null;
end $$;

-- 4) Penyimpanan file PO / quotation (bucket privat)
insert into storage.buckets (id, name, public, file_size_limit)
values ('po-files', 'po-files', false, 33554432)   -- 32 MB per file
on conflict (id) do nothing;

drop policy if exists "login_boleh_file" on storage.objects;
create policy "login_boleh_file" on storage.objects
  for all to authenticated
  using (bucket_id = 'po-files') with check (bucket_id = 'po-files');
