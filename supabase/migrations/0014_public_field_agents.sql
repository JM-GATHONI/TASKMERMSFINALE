-- supabase/migrations/0014_public_field_agents.sql
create table if not exists public.field_agents (
  id uuid primary key references auth.users(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  branch text,
  status text not null default 'Active',
  assigned_properties jsonb default '[]',
  commission_rate numeric default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.field_agents enable row level security;
create policy "field_agents_select_own" on public.field_agents for select to authenticated using (id = auth.uid() or created_by = auth.uid());
create policy "field_agents_insert_own" on public.field_agents for insert to authenticated with check (created_by = auth.uid());
create policy "field_agents_update_own" on public.field_agents for update to authenticated using (id = auth.uid() or created_by = auth.uid()) with check (id = auth.uid() or created_by = auth.uid());
create policy "field_agents_delete_own" on public.field_agents for delete to authenticated using (created_by = auth.uid());
