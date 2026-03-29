-- supabase/migrations/0015_public_contractors.sql
create table if not exists public.contractors (
  id uuid primary key references auth.users(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  specialty text,
  rating numeric default 0,
  status text not null default 'Active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.contractors enable row level security;
create policy "contractors_select_own" on public.contractors for select to authenticated using (id = auth.uid() or created_by = auth.uid());
create policy "contractors_insert_own" on public.contractors for insert to authenticated with check (created_by = auth.uid());
create policy "contractors_update_own" on public.contractors for update to authenticated using (id = auth.uid() or created_by = auth.uid()) with check (id = auth.uid() or created_by = auth.uid());
create policy "contractors_delete_own" on public.contractors for delete to authenticated using (created_by = auth.uid());
