-- Increment download count
create or replace function public.increment_download_count(p_product_id uuid)
returns void language plpgsql security definer
as $$
begin
  update public.products
  set download_count = download_count + 1
  where id = p_product_id;
end;
$$;

-- Update seller stats after a sale
create or replace function public.update_seller_stats(p_seller_id uuid, p_amount integer)
returns void language plpgsql security definer
as $$
begin
  update public.profiles
  set
    total_sales = total_sales + 1,
    total_revenue = total_revenue + p_amount
  where id = p_seller_id;
end;
$$;

-- Full-text search column (computed)
alter table public.products
  add column if not exists fts tsvector
  generated always as (
    to_tsvector('english', title || ' ' || short_description)
  ) stored;

create index if not exists products_fts_idx on public.products using gin(fts);
