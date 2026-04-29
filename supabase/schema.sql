create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  category text,
  year integer,
  summary text,
  image_url text,
  github_url text,
  demo_url text,
  content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;

create trigger projects_set_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

alter table public.projects enable row level security;

-- Temporary policy for this no-login admin build when using anon key.
-- For production, remove these policies and replace them with authenticated admin policies.
create policy "Allow public read projects"
on public.projects for select
using (true);

create policy "Allow public insert projects"
on public.projects for insert
with check (true);

create policy "Allow public update projects"
on public.projects for update
using (true)
with check (true);

create policy "Allow public delete projects"
on public.projects for delete
using (true);
