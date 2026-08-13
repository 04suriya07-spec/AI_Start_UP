-- Increment sales count atomically
create or replace function increment_sales_count(project_id uuid)
returns void as $$
  update public.projects
  set sales_count = sales_count + 1
  where id = project_id;
$$ language sql security definer;
