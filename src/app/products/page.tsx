import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";
import type { Product } from "@/types";

interface SearchParams {
  category?: string;
  search?: string;
  sort?: string;
  difficulty?: string;
  min_price?: string;
  max_price?: string;
  featured?: string;
  page?: string;
}

const PAGE_SIZE = 12;

async function getProducts(params: SearchParams): Promise<{
  products: Product[];
  total: number;
}> {
  const supabase = await createClient();
  const page = Number(params.page ?? 1);
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("products")
    .select("*, seller:profiles(*)", { count: "exact" })
    .eq("status", "approved");

  if (params.category) query = query.eq("category", params.category);
  if (params.difficulty) query = query.eq("difficulty_level", params.difficulty);
  if (params.featured === "true") query = query.eq("featured", true);
  if (params.min_price) query = query.gte("price", Number(params.min_price) * 100);
  if (params.max_price) query = query.lte("price", Number(params.max_price) * 100);

  if (params.search) {
    query = query.textSearch(
      "fts",
      params.search.replace(/\s+/g, " & "),
      { type: "websearch", config: "english" }
    );
  }

  const sort = params.sort ?? "newest";
  switch (sort) {
    case "popular": query = query.order("download_count", { ascending: false }); break;
    case "rating": query = query.order("average_rating", { ascending: false }); break;
    case "price_asc": query = query.order("price", { ascending: true }); break;
    case "price_desc": query = query.order("price", { ascending: false }); break;
    default: query = query.order("created_at", { ascending: false });
  }

  const { data, count } = await query.range(from, from + PAGE_SIZE - 1);
  return { products: (data as Product[]) ?? [], total: count ?? 0 };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { products, total } = await getProducts(params);
  const page = Number(params.page ?? 1);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {params.search ? `Results for "${params.search}"` :
           params.category ? params.category.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) :
           "All Projects"}
        </h1>
        <p className="text-[var(--muted-foreground)] mt-1">
          {total} project{total !== 1 ? "s" : ""} available
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <ProductFilters current={params} />
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-16 text-center">
              <p className="text-4xl mb-4">🔍</p>
              <h3 className="font-semibold mb-2">No projects found</h3>
              <p className="text-sm text-[var(--muted-foreground)]">
                Try a different search or browse all categories.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <a
                      key={p}
                      href={`?${new URLSearchParams({ ...params, page: String(p) })}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm transition-colors ${
                        p === page
                          ? "bg-[var(--primary)] text-white"
                          : "border border-[var(--card-border)] hover:border-[var(--primary)]"
                      }`}
                    >
                      {p}
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
